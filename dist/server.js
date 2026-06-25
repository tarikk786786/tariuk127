"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const Message_1 = require("./models/Message");
const Settings_1 = require("./models/Settings");
const genai_1 = require("@google/genai");
const admin_1 = __importDefault(require("./routes/admin"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const whatsapp_web_js_1 = require("whatsapp-web.js");
const qrcode_1 = __importDefault(require("qrcode"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// Security Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express_1.default.json());
// Rate Limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);
app.use('/api/admin', admin_1.default);
const PORT = process.env.PORT || 3001;
// MongoDB Connection with Resilience
const connectDB = async () => {
    try {
        mongoose_1.default.set('strictQuery', false);
        await mongoose_1.default.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/tarik-ai', {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('✅ Connected to MongoDB Atlas');
    }
    catch (err) {
        console.error('❌ MongoDB Connection Error:', err);
        setTimeout(connectDB, 5000);
    }
};
connectDB();
// Always Live Ping Route
app.get('/api/ping', (req, res) => {
    res.status(200).send('pong');
});
// --- WhatsApp Web JS Integration ---
let whatsappStatus = 'disconnected';
let currentQR = '';
const client = new whatsapp_web_js_1.Client({
    authStrategy: new whatsapp_web_js_1.LocalAuth(),
    puppeteer: {
        executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    }
});
client.on('qr', async (qr) => {
    console.log('QR Code Received, scan to authenticate.');
    whatsappStatus = 'qr_ready';
    try {
        currentQR = await qrcode_1.default.toDataURL(qr);
    }
    catch (err) {
        console.error('Failed to generate QR data URL', err);
    }
});
client.on('ready', () => {
    console.log('✅ WhatsApp Web Client is ready!');
    whatsappStatus = 'connected';
    currentQR = '';
});
client.on('disconnected', (reason) => {
    console.log('❌ WhatsApp was disconnected', reason);
    whatsappStatus = 'disconnected';
    currentQR = '';
    // Optionally client.initialize() again to get a new QR
    setTimeout(() => {
        client.initialize();
    }, 5000);
});
client.on('message', async (msg) => {
    try {
        if (msg.from === 'status@broadcast')
            return;
        const phone = msg.from;
        const text = msg.body;
        const contact = await msg.getContact();
        const name = contact.pushname || contact.name || '';
        // Save incoming message
        await Message_1.Message.create({
            phone,
            name,
            text,
            direction: 'incoming',
            source: 'user',
            status: 'received'
        });
        // Fetch settings
        let settings = await Settings_1.Settings.findOne();
        if (!settings) {
            settings = await Settings_1.Settings.create({});
        }
        if (settings.aiEnabled && !settings.maintenanceMode) {
            // Trigger AI Reply
            await handleAiReply(phone, text, settings.systemPrompt);
        }
    }
    catch (err) {
        console.error('❌ Error handling incoming message:', err);
    }
});
client.initialize();
// Endpoint for Admin Dashboard to check status and get QR
app.get('/api/admin/whatsapp/status', (req, res) => {
    res.json({
        status: whatsappStatus,
        qr: currentQR
    });
});
// AI Reply Logic
async function handleAiReply(phone, text, systemPrompt) {
    try {
        const ai = new genai_1.GoogleGenAI({ apiKey: process.env.AI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: text,
            config: {
                systemInstruction: systemPrompt
            }
        });
        const replyText = response.text || "Sorry, I couldn't generate a response.";
        // Save outgoing message to DB
        await Message_1.Message.create({
            phone,
            text: replyText,
            direction: 'outgoing',
            source: 'ai',
            status: 'sent'
        });
        // Send via WhatsApp Web Client
        await client.sendMessage(phone, replyText);
    }
    catch (err) {
        console.error('❌ AI/WhatsApp Send Error:', err.message);
    }
}
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on port ${PORT}`);
});
