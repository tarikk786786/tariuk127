"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const axios_1 = __importDefault(require("axios"));
const Message_1 = require("../models/Message");
const Settings_1 = require("../models/Settings");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    // Basic dev login for now. 
    // In production, we'd hash passwords and check DB.
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const secret = process.env.JWT_SECRET || 'fallback-secret-for-dev';
        const token = jsonwebtoken_1.default.sign({ email, role: 'admin' }, secret, { expiresIn: '24h' });
        return res.json({ token });
    }
    return res.status(401).json({ error: 'Invalid credentials' });
});
router.get('/stats', auth_1.authMiddleware, async (req, res) => {
    try {
        const totalMessages = await Message_1.Message.countDocuments();
        const totalUsers = (await Message_1.Message.distinct('phone')).length;
        // Determine active today
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const activeToday = (await Message_1.Message.distinct('phone', { timestamp: { $gte: startOfDay } })).length;
        const autoRepliesSent = await Message_1.Message.countDocuments({ source: 'ai' });
        res.json({
            totalChats: totalMessages,
            totalUsers,
            activeToday,
            autoRepliesSent,
            whatsappStatus: 'online', // we assume online if webhooks work
            uptime: process.uptime()
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});
router.get('/chats', auth_1.authMiddleware, async (req, res) => {
    try {
        // Aggregation to get recent chats per user
        const chats = await Message_1.Message.aggregate([
            { $sort: { timestamp: -1 } },
            { $group: {
                    _id: "$phone",
                    name: { $first: "$name" },
                    lastMessage: { $first: "$text" },
                    timestamp: { $first: "$timestamp" },
                    count: { $sum: 1 }
                } },
            { $sort: { timestamp: -1 } }
        ]);
        res.json({
            chats: chats.map(c => ({
                phone: c._id,
                name: c.name,
                lastMessage: c.lastMessage,
                timestamp: c.timestamp,
                messages: new Array(c.count) // Just to pass length to frontend
            }))
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch chats' });
    }
});
router.get('/settings', auth_1.authMiddleware, async (req, res) => {
    try {
        let settings = await Settings_1.Settings.findOne();
        if (!settings) {
            settings = await Settings_1.Settings.create({});
        }
        res.json(settings);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});
router.put('/settings', auth_1.authMiddleware, async (req, res) => {
    try {
        const updated = await Settings_1.Settings.findOneAndUpdate({}, req.body, { new: true, upsert: true });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update settings' });
    }
});
// Manual reply
router.post('/manual-reply', auth_1.authMiddleware, async (req, res) => {
    const { phone, text } = req.body;
    if (!phone || !text)
        return res.status(400).json({ error: 'Missing fields' });
    try {
        const WABA_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
        const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
        if (!WABA_ID || !ACCESS_TOKEN) {
            return res.status(500).json({ error: 'WhatsApp API not configured' });
        }
        await axios_1.default.post(`https://graph.facebook.com/v19.0/${WABA_ID}/messages`, {
            messaging_product: "whatsapp",
            to: phone,
            type: "text",
            text: { body: text }
        }, {
            headers: {
                Authorization: `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        await Message_1.Message.create({
            phone,
            text,
            direction: 'outgoing',
            source: 'admin',
            status: 'sent'
        });
        res.json({ success: true });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to send message', details: err.message });
    }
});
exports.default = router;
