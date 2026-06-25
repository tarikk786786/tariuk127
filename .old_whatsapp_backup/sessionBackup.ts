import { MongoClient, GridFSBucket } from 'mongodb';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const archiverModule = require('archiver');
const extractModule = require('extract-zip');
const extract = extractModule.default || extractModule;

const TOKENS_DIR = path.join(process.cwd(), 'tokens', 'whatsapp-reply-agent');
const ZIP_FILE_PATH = path.join(process.cwd(), 'tokens_backup.zip');
const DB_NAME = 'whatsapp_bot_db';
const FILE_NAME = 'whatsapp_session.zip';

export async function backupSessionToDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.log('[MongoDB Backup] No MONGODB_URI provided. Add it to .env to enable cloud backups.');
    return false;
  }
  
  console.log('[MongoDB Backup] Starting backup of WhatsApp session...');
  
  if (!fs.existsSync(TOKENS_DIR)) {
    console.log('[MongoDB Backup] Tokens directory does not exist. Nothing to backup.');
    return false;
  }

  try {
    // 1. Safely copy the directory to a temp location, ignoring locked files
    const TEMP_DIR = path.join(process.cwd(), 'tokens_temp');
    if (fs.existsSync(TEMP_DIR)) {
      fs.rmSync(TEMP_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(TEMP_DIR, { recursive: true });

    const safeCopy = (src: string, dest: string) => {
      try {
        const entries = fs.readdirSync(src);
        for (const entry of entries) {
          const srcPath = path.join(src, entry);
          const destPath = path.join(dest, entry);
          try {
            const stat = fs.statSync(srcPath);
            if (stat.isDirectory()) {
              if (entry === 'Cache' || entry === 'Code Cache' || entry === 'GPUCache' || entry === 'DawnCache') continue;
              fs.mkdirSync(destPath, { recursive: true });
              safeCopy(srcPath, destPath);
            } else {
              try {
                fs.copyFileSync(srcPath, destPath);
              } catch (e: any) {
                // Ignore EBUSY when copying locked files
              }
            }
          } catch (err: any) {
             // Ignore stat errors for locked files
          }
        }
      } catch (err) {}
    };

    safeCopy(TOKENS_DIR, TEMP_DIR);

    // 2. Zip the temp directory using archiver
    await new Promise<void>((resolve, reject) => {
      const output = fs.createWriteStream(ZIP_FILE_PATH);
      const archive = new archiverModule.ZipArchive({ zlib: { level: 6 } });
      
      output.on('close', () => resolve());
      output.on('finish', () => resolve());
      archive.on('error', (err: any) => reject(err));
      
      archive.pipe(output);
      archive.directory(TEMP_DIR, false);
      archive.finalize();
    });

    const zipSize = fs.statSync(ZIP_FILE_PATH).size;
    console.log(`[MongoDB Backup] Tokens zipped (${(zipSize / 1024 / 1024).toFixed(1)} MB). Uploading to MongoDB GridFS...`);

    // Clean up temp dir
    try { fs.rmSync(TEMP_DIR, { recursive: true, force: true }); } catch (e) {}

    // 2. Upload to MongoDB GridFS
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    const bucket = new GridFSBucket(db, { bucketName: 'sessions' });

    // Delete existing backup if it exists
    const files = await bucket.find({ filename: FILE_NAME }).toArray();
    for (const file of files) {
      await bucket.delete(file._id);
    }

    // Upload new backup
    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(ZIP_FILE_PATH)
        .pipe(bucket.openUploadStream(FILE_NAME))
        .on('error', reject)
        .on('finish', resolve);
    });

    await client.close();
    
    // Cleanup local zip
    if (fs.existsSync(ZIP_FILE_PATH)) fs.unlinkSync(ZIP_FILE_PATH);
    
    console.log('[MongoDB Backup] ✅ WhatsApp session successfully backed up to MongoDB.');
    return true;
  } catch (error) {
    console.error('[MongoDB Backup] ❌ Backup failed:', error);
    // Cleanup zip on failure
    if (fs.existsSync(ZIP_FILE_PATH)) try { fs.unlinkSync(ZIP_FILE_PATH); } catch {}
    return false;
  }
}

export async function restoreSessionFromDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.log('[MongoDB Restore] No MONGODB_URI provided. Skipping cloud restore.');
    return false;
  }

  // If session already exists locally, skip restore
  if (fs.existsSync(TOKENS_DIR) && fs.readdirSync(TOKENS_DIR).length > 5) {
    console.log('[MongoDB Restore] Local session exists. Skipping cloud restore.');
    return true;
  }

  console.log('[MongoDB Restore] Checking for existing WhatsApp session backup in MongoDB...');

  try {
    const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    await client.connect();
    const db = client.db(DB_NAME);
    const bucket = new GridFSBucket(db, { bucketName: 'sessions' });

    const files = await bucket.find({ filename: FILE_NAME }).toArray();
    if (files.length === 0) {
      console.log('[MongoDB Restore] No session backup found in MongoDB.');
      await client.close();
      return false;
    }

    console.log('[MongoDB Restore] Backup found! Downloading and extracting...');

    // Ensure tokens parent directory exists
    if (!fs.existsSync(TOKENS_DIR)) fs.mkdirSync(TOKENS_DIR, { recursive: true });

    // Download zip from GridFS
    await new Promise<void>((resolve, reject) => {
      bucket.openDownloadStreamByName(FILE_NAME)
        .pipe(fs.createWriteStream(ZIP_FILE_PATH))
        .on('error', reject)
        .on('finish', resolve);
    });

    await client.close();

    // Extract zip
    await extract(ZIP_FILE_PATH, { dir: TOKENS_DIR });
    
    // Cleanup local zip
    if (fs.existsSync(ZIP_FILE_PATH)) fs.unlinkSync(ZIP_FILE_PATH);

    console.log('[MongoDB Restore] ✅ WhatsApp session successfully restored from MongoDB.');
    return true;
  } catch (error) {
    console.error('[MongoDB Restore] ❌ Restore failed:', error);
    // Cleanup zip on failure
    if (fs.existsSync(ZIP_FILE_PATH)) try { fs.unlinkSync(ZIP_FILE_PATH); } catch {}
    return false;
  }
}
