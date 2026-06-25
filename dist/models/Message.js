"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Message = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const MessageSchema = new mongoose_1.default.Schema({
    phone: { type: String, required: true },
    name: { type: String, default: '' },
    text: { type: String, required: true },
    direction: { type: String, enum: ['incoming', 'outgoing'], required: true },
    source: { type: String, enum: ['user', 'ai', 'admin'], required: true },
    status: { type: String, enum: ['sent', 'delivered', 'read', 'failed', 'received'], default: 'received' },
    timestamp: { type: Date, default: Date.now }
});
exports.Message = mongoose_1.default.models.Message || mongoose_1.default.model('Message', MessageSchema);
