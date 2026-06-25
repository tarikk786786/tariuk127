require('dotenv').config();
const express = require('express');
const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const QRCode = require('qrcode');
const { initDB, getOrCreateUser, getChatHistory, saveMessage } = require('./database');
const { generateAIResponse } = require('./ai');

const app = express();
const PORT = process.env.PORT || 3000;

let currentQR = '';
let isConnected = false;

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }) // suppress verbose logs
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('New QR Code generated.');
            currentQR = await QRCode.toDataURL(qr);
        }
        
        if (connection === 'close') {
            isConnected = false;
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed due to', lastDisconnect.error, ', reconnecting:', shouldReconnect);
            if (shouldReconnect) connectToWhatsApp();
        } else if (connection === 'open') {
            console.log('WhatsApp Bot is connected and ready!');
            isConnected = true;
            currentQR = '';
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const m = messages[0];
        
        // Ignore status updates and own messages
        if (!m.message || m.key.fromMe || m.key.remoteJid === 'status@broadcast') return;

        const remoteJid = m.key.remoteJid;
        const senderNumber = remoteJid.split('@')[0];

        // Extract text message (handle different message types)
        const textMessage = m.message.conversation || 
                            m.message.extendedTextMessage?.text || 
                            "";

        if (!textMessage.trim()) return;

        console.log(`Received message from ${senderNumber}: ${textMessage}`);

        try {
            const user = await getOrCreateUser(senderNumber);
            await saveMessage(senderNumber, 'user', textMessage);
            const history = await getChatHistory(senderNumber, 10);
            
            // Show typing indicator
            await sock.sendPresenceUpdate('composing', remoteJid);
            
            const aiResponseText = await generateAIResponse(textMessage, history, user);
            
            // Stop typing indicator
            await sock.sendPresenceUpdate('paused', remoteJid);
            
            await sock.sendMessage(remoteJid, { text: aiResponseText });
            await saveMessage(senderNumber, 'model', aiResponseText);

        } catch (error) {
            console.error('Error processing message:', error);
        }
    });
}

// Express Server Routes
app.get('/', (req, res) => {
    if (isConnected) {
        res.send(`
            <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
                <h1 style="color: green;">WhatsApp Bot is Connected and Running! 🚀</h1>
                <p>The AI assistant is active and waiting for messages.</p>
            </div>
        `);
    } else if (currentQR) {
        res.send(`
            <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
                <h1>Scan QR Code to Connect WhatsApp</h1>
                <p>Open WhatsApp > Linked Devices > Link a Device</p>
                <img src="${currentQR}" alt="QR Code" style="width: 300px; height: 300px; border: 1px solid #ccc; border-radius: 10px;" />
                <p><small>Refresh the page if the QR code expires.</small></p>
            </div>
        `);
    } else {
        res.send(`
            <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
                <h1>Starting up... 🔄</h1>
                <p>Please refresh in a few seconds to see the QR code.</p>
            </div>
        `);
    }
});

// Start everything
async function startApp() {
    console.log("Initializing database...");
    await initDB();
    console.log("Connecting to WhatsApp...");
    await connectToWhatsApp();
    
    app.listen(PORT, () => {
        console.log(`Server is running! Open http://localhost:${PORT} in your browser to scan the QR code.`);
    });
}

startApp();
