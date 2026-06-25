import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import qrcode from 'qrcode-terminal';
import db from './src/lib/db';
import { Mistral } from '@mistralai/mistralai';
import { config } from 'dotenv';
config();

const mistral = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });
const agentId = process.env.MISTRAL_AGENT_ID as string;

// Reconnect logic
async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_info_baileys');
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        browser: ['Tarik AI Premium', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('Scan the QR code above to connect WhatsApp.');
        }

        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed due to', lastDisconnect?.error, ', reconnecting:', shouldReconnect);
            
            if (shouldReconnect) {
                setTimeout(connectToWhatsApp, 3000);
            }
        } else if (connection === 'open') {
            console.log('✅ WhatsApp bot is connected and ready!');
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        if (m.type !== 'notify') return;
        
        for (const msg of m.messages) {
            if (!msg.message || msg.key.fromMe) continue;

            const remoteJid = msg.key.remoteJid;
            if (!remoteJid || remoteJid.endsWith('@g.us')) continue; // Ignore groups for now
            
            const content = msg.message.conversation || msg.message.extendedTextMessage?.text;
            if (!content) continue;

            const pushName = msg.pushName || 'Unknown';
            const phone = remoteJid.split('@')[0];
            
            console.log(`📩 Message from ${pushName} (${phone}): ${content}`);

            // Insert or update conversation
            let conversation: any = db.prepare('SELECT id, mode FROM conversations WHERE id = ?').get(remoteJid);
            if (!conversation) {
                db.prepare(`
                    INSERT INTO conversations (id, phone_number, contact_name, last_message_at, mode)
                    VALUES (?, ?, ?, CURRENT_TIMESTAMP, 'agent')
                `).run(remoteJid, phone, pushName);
                conversation = { id: remoteJid, mode: 'agent' };
            } else {
                db.prepare(`
                    UPDATE conversations SET contact_name = ?, last_message_at = CURRENT_TIMESTAMP WHERE id = ?
                `).run(pushName, remoteJid);
            }

            // Insert user message
            db.prepare(`
                INSERT INTO messages (id, conversation_id, content, role, status)
                VALUES (?, ?, ?, 'user', 'sent')
            `).run(msg.key.id, remoteJid, content);

            // Handle Agent Mode
            if (conversation.mode === 'agent') {
                try {
                    console.log('🤖 Generating AI response...');
                    // Get recent messages for context
                    const history = db.prepare(`
                        SELECT role, content FROM messages 
                        WHERE conversation_id = ? 
                        ORDER BY created_at ASC LIMIT 10
                    `).all(remoteJid);
                    
                    const chatResponse = await mistral.agents.complete({
                        agentId: agentId,
                        messages: history.map((msg: any) => ({
                            role: msg.role,
                            content: msg.content
                        }))
                    });
                    const aiContent = chatResponse.choices?.[0]?.message?.content as string;
                    
                    if (aiContent) {
                        // Send via WhatsApp
                        await sock.sendMessage(remoteJid, { text: aiContent });
                        
                        // Save assistant message to DB
                        db.prepare(`
                            INSERT INTO messages (id, conversation_id, content, role, status)
                            VALUES (lower(hex(randomblob(16))), ?, ?, 'assistant', 'sent')
                        `).run(remoteJid, aiContent);
                        
                        db.prepare(`
                            UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP WHERE id = ?
                        `).run(remoteJid);
                    }
                } catch (err) {
                    console.error('❌ AI generation error:', err);
                }
            }
        }
    });

    // Poll DB for pending manual messages
    setInterval(async () => {
        try {
            const pending = db.prepare(`
                SELECT id, conversation_id, content FROM messages 
                WHERE status = 'pending_send'
            `).all() as any[];
            
            for (const msg of pending) {
                console.log(`📤 Sending manual message to ${msg.conversation_id}...`);
                await sock.sendMessage(msg.conversation_id, { text: msg.content });
                
                db.prepare(`
                    UPDATE messages SET status = 'sent' WHERE id = ?
                `).run(msg.id);
            }
        } catch (err) {
            console.error('Error polling pending messages:', err);
        }
    }, 2000);
}

connectToWhatsApp().catch(console.error);
