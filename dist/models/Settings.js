"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Settings = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const SettingsSchema = new mongoose_1.default.Schema({
    systemPrompt: { type: String, default: "You are Tarik Bhai's AI assistant." },
    aiEnabled: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false }
});
exports.Settings = mongoose_1.default.models.Settings || mongoose_1.default.model('Settings', SettingsSchema);
