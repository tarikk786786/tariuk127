"use client";
import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, 100);
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const msg = { role: 'user', text: input.trim(), timestamp: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, msg]);
    setInput('');
    setIsLoading(true);

    try {
      // Future API Call to the Express Backend
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'model', text: 'This is a premium AI response! (Backend API connection pending)', timestamp: new Date().toLocaleTimeString() }]);
        setIsLoading(false);
      }, 1000);
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0f] text-gray-100">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-black/40 backdrop-blur-xl z-10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center shadow-lg">
          <Zap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight">Tarik Bhai AI</h1>
          <p className="text-xs text-cyan-400 font-medium">● Online</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-4 scroll-smooth">
        <AnimatePresence>
          {messages.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <Sparkles size={36} className="text-cyan-400 mb-4" />
              <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
              <p className="text-gray-400">Ask me anything, from code to business ideas.</p>
            </motion.div>
          ) : (
            messages.map((msg, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg ${msg.role === 'user' ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white rounded-br-sm' : 'bg-white/10 border border-white/10 text-gray-100 rounded-bl-sm'}`}>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  <p className="text-[10px] mt-2 text-white/50 text-right">{msg.timestamp}</p>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex items-center gap-2 text-xs text-cyan-400"
          >
            <div className="flex gap-1">
              <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}>●</motion.span>
              <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}>●</motion.span>
              <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}>●</motion.span>
            </div>
            AI is typing...
          </motion.div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="flex gap-2 max-w-3xl mx-auto">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
          <button onClick={handleSend} disabled={!input.trim() || isLoading} className="p-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-all">
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
