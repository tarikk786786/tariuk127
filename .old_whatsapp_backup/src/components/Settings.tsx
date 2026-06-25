import { useState, useEffect } from 'react';
import { Save, ShieldCheck, Lock, Palette, MessageSquare, Bot, Key, Zap, Settings as SettingsIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function Settings() {
  const [aiName, setAiName] = useState('Tarik Bhai AI');
  const [welcomeMessage, setWelcomeMessage] = useState('Hi, I am an advanced AI assistant built to help you with coding, writing, research, and more.');
  const [themeMode, setThemeMode] = useState('Dark');
  const [primaryColor, setPrimaryColor] = useState('Blue');
  const [maxLength, setMaxLength] = useState(2000);
  const [temperature, setTemperature] = useState(0.7);
  const [historyEnabled, setHistoryEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 400);
  }, []);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      // Simulating save
    }, 800);
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-zinc-800 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-3">
            <SettingsIcon className="text-blue-500" size={28} />
            System Configuration
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">Manage AI persona, security, and interface preferences.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="btn-secondary bg-blue-600 hover:bg-blue-500 border-blue-500/50 text-white shadow-lg shadow-blue-500/20 active:scale-95 px-6"
        >
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Persona Settings */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl"><Bot size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">AI Persona</h2>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1.5">AI Name</label>
              <input 
                type="text" 
                value={aiName}
                onChange={(e) => setAiName(e.target.value)}
                className="input-premium"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1.5">Welcome Message</label>
              <textarea 
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                rows={3}
                className="input-premium resize-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Security & API */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl"><Lock size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">Security & API</h2>
          </div>
          
          <div className="space-y-5">
            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 flex gap-3 items-start">
              <ShieldCheck className="text-emerald-500 shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-emerald-200/70 leading-relaxed">
                For ultimate security, API keys are never exposed to the frontend. All models and keys are strictly managed via backend environment variables.
              </p>
            </div>
            
            <div>
              <label className="flex items-center justify-between text-sm font-medium text-zinc-400 mb-1.5">
                <span>Gemini API Key</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Secure (ENV)</span>
              </label>
              <div className="input-premium flex items-center justify-between opacity-50 select-none cursor-not-allowed bg-zinc-950/50">
                <span className="text-zinc-500 text-sm tracking-widest">••••••••••••••••••••••••••••</span>
                <Key size={16} className="text-zinc-600" />
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between text-sm font-medium text-zinc-400 mb-1.5">
                <span>Active Model</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Secure (ENV)</span>
              </label>
              <div className="input-premium flex items-center justify-between opacity-50 select-none cursor-not-allowed bg-zinc-950/50">
                <span className="text-zinc-500 text-sm font-mono">gemini-2.0-flash</span>
                <Zap size={16} className="text-zinc-600" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Interface & Theme */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl"><Palette size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">Interface</h2>
          </div>
          
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Theme Mode</label>
                <select 
                  value={themeMode}
                  onChange={(e) => setThemeMode(e.target.value)}
                  className="input-premium appearance-none bg-zinc-900"
                >
                  <option value="Dark">Dark Premium</option>
                  <option value="Light">Light Clean</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Primary Color</label>
                <select 
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="input-premium appearance-none bg-zinc-900"
                >
                  <option value="Blue">Blue 500</option>
                  <option value="Violet">Violet 500</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
              <div>
                <p className="font-medium text-zinc-200 text-sm">Local Chat History</p>
                <p className="text-xs text-zinc-500 mt-0.5">Save chat locally in browser</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={historyEnabled} onChange={(e) => setHistoryEnabled(e.target.checked)} />
                <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>
          </div>
        </motion.div>

        {/* Model Generation Settings */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800/50 pb-4">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl"><MessageSquare size={20} /></div>
            <h2 className="text-lg font-semibold text-zinc-100">Generation Parameters</h2>
          </div>
          
          <div className="space-y-8 pt-2">
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-zinc-400">Max Response Length</label>
                <span className="text-xs font-bold bg-blue-500/10 text-blue-400 px-2 py-1 rounded-md border border-blue-500/20">{maxLength} tokens</span>
              </div>
              <input 
                type="range" min="100" max="4000" step="100" 
                value={maxLength} onChange={(e) => setMaxLength(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
              />
            </div>
            
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-zinc-400">Temperature (Creativity)</label>
                <span className="text-xs font-bold bg-blue-500/10 text-blue-400 px-2 py-1 rounded-md border border-blue-500/20">{temperature.toFixed(2)}</span>
              </div>
              <input 
                type="range" min="0" max="1" step="0.05" 
                value={temperature} onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
              />
              <div className="flex justify-between text-xs text-zinc-600 mt-2 font-medium">
                <span>Precise</span>
                <span>Creative</span>
              </div>
            </div>
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
}
