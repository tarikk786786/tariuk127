import Database from 'better-sqlite3';
import path from 'path';

// Connect to SQLite database in the root folder
const dbPath = path.resolve(process.cwd(), 'database.sqlite');

const globalForDb = global as unknown as {
  db: Database.Database | undefined
}

const db = globalForDb.db ?? new Database(dbPath, { 
    // verbose: process.env.NODE_ENV === 'development' ? console.log : undefined 
});

if (process.env.NODE_ENV !== 'production') globalForDb.db = db;

// Enable WAL mode for better concurrent performance
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000'); // Wait up to 5s for lock

// Initialize schema
try {
    db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        phone_number TEXT NOT NULL,
        contact_name TEXT,
        last_message_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        mode TEXT DEFAULT 'agent'
    );

    CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        content TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
        status TEXT DEFAULT 'sent',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(conversation_id) REFERENCES conversations(id)
    );

    CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at ON conversations(last_message_at DESC);
    CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id, created_at ASC);
    `);
} catch (e) {
    console.error('Failed to initialize DB schema:', e);
}

export default db;
