import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Trash2, Sparkles, AlertCircle, Zap, Shield, ArrowDown, Bot, User, MessageSquare, ThumbsUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

const WELCOME_MSG = `Hi! I'm Tarik Bhai AI — your advanced digital assistant. I can help with coding, research, writing, planning, and problem-solving at lightning speed. What can I help you with today? ⚡`;

const QUICK_PROMPTS = [
  { icon: '💻', label: 'Write code for me' },
  { icon: '📝', label: 'Help me write content' },
  { icon: '🧠', label: 'Explain a complex topic' },
  { icon: '💡', label: 'Brainstorm business ideas' },
  { icon: '🎨', label: 'Give UI/UX suggestions' },
  { icon: '🔍', label: 'Research something for me' },
];

export default function UserChat() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('tarik-ai-chat');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showScroll, setShowScroll] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Rate limiting
  const [msgCount, setMsgCount] = useState(0);
  const [rateLimited, setRateLimited] = useState(false);

  const getApiUrl = (path: string) => {
    // Determine backend URL based on environment if needed
    const backendUrl = import.meta.env.DEV ? "" : "https://wp-ai-1.onrender.com";
    return `${backendUrl}${path}`;
  };

  useEffect(() => {
    localStorage.setItem('tarik-ai-chat', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetch(getApiUrl('/api/announcement')).then(r => r.json()).then(d => {
      if (d.text) setAnnouncement(d.text);
    }).catch(() => {});
  }, []);

  // Reset rate limit every minute
  useEffect(() => {
    const interval = setInterval(() => { setMsgCount(0); setRateLimited(false); }, 60000);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 100);
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setShowScroll(scrollHeight - scrollTop - clientHeight > 100);
  };

  const handleSend = async (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText || isLoading) return;

    // Rate limit: 15 messages per minute
    if (msgCount >= 15) {
      setRateLimited(true);
      setError('You are sending messages too fast. Please wait a moment.');
      return;
    }
    setMsgCount(prev => prev + 1);

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { role: 'user', text: msgText, timestamp: now };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(getApiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages.slice(-20) })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Server error. Please try again.');
      }

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages([...newMessages, { role: 'model', text: data.reply, timestamp: aiTime }]);
    } catch (err: any) {
      setError(err.message || 'Something went wrong processing your request.');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    if (confirm('Are you sure you want to clear the entire chat history?')) {
      setMessages([]);
      localStorage.removeItem('tarik-ai-chat');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#09090b] text-zinc-100 font-sans relative overflow-hidden">
      
      {/* Premium Gradient Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 glass-panel border-b-0 border-zinc-800/50 z-10 sticky top-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Zap size={20} className="text-white fill-white/20" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight text-white">Tarik Bhai AI</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="relative flex h-2 w-2">
                {isLoading ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                )}
              </span>
              <p className="text-xs text-zinc-400 font-medium">
                {isLoading ? 'Thinking...' : 'Online & Ready'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {messages.length > 0 && (
            <button 
              onClick={clearChat} 
              className="p-2.5 rounded-xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 transition-all border border-zinc-800/50"
              title="Clear Chat"
            >
              <Trash2 size={18} />
            </button>
          )}
          <button 
            onClick={() => navigate('/admin')} 
            title="Admin Dashboard" 
            className="p-2.5 rounded-xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-blue-400 transition-all border border-zinc-800/50"
          >
            <Shield size={18} />
          </button>
        </div>
      </header>

      {/* Announcement Banner */}
      <AnimatePresence>
        {announcement && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-2.5 text-sm text-center bg-blue-500/10 text-blue-300 border-y border-blue-500/20 flex items-center justify-center gap-2">
              <span className="animate-pulse">🔔</span> {announcement}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div 
        ref={scrollRef} 
        onScroll={handleScroll} 
        className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 z-0 relative"
      >
        {messages.length === 0 ? (
          /* Welcome Screen */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center min-h-[70vh] max-w-2xl mx-auto text-center px-4"
          >
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-8 bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_40px_rgba(59,130,246,0.3)] relative group">
              <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
              <Sparkles size={40} className="text-white relative z-10" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-white">How can I help you today?</h2>
            <p className="text-base md:text-lg mb-10 leading-relaxed text-zinc-400 max-w-lg">{WELCOME_MSG}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              {QUICK_PROMPTS.map((p, i) => (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 + 0.2 }}
                  key={i}
                  onClick={() => handleSend(p.label)}
                  className="flex items-center gap-4 px-5 py-4 rounded-2xl text-left transition-all bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 active:scale-[0.98] group"
                >
                  <div className="w-10 h-10 rounded-xl bg-zinc-800 group-hover:bg-zinc-700 flex items-center justify-center text-xl transition-colors">
                    {p.icon}
                  </div>
                  <span className="text-zinc-300 font-medium group-hover:text-white transition-colors">{p.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          /* Chat Messages */
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={i} 
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'user' ? (
                    <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                      <User size={16} className="text-zinc-400" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                      <Bot size={18} className="text-white" />
                    </div>
                  )}
                </div>

                {/* Bubble */}
                <div className={`max-w-[85%] md:max-w-[75%] rounded-3xl px-6 py-4 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-zinc-800 text-zinc-100 rounded-tr-sm'
                    : 'bg-zinc-900/80 border border-zinc-800/80 text-zinc-300 rounded-tl-sm backdrop-blur-sm'
                }`}>
                  <div className="prose prose-invert max-w-none text-sm md:text-base leading-relaxed">
                    {/* Render text with basic formatting support (newlines to br) */}
                    {msg.text.split('\n').map((line, idx) => (
                      <React.Fragment key={idx}>
                        {line}
                        {idx !== msg.text.split('\n').length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className={`text-[10px] mt-3 font-medium flex items-center gap-2 ${msg.role === 'user' ? 'text-zinc-500 justify-end' : 'text-zinc-600 justify-start'}`}>
                    <span>{msg.timestamp}</span>
                    {msg.role === 'model' && (
                      <div className="flex items-center gap-1.5 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="hover:text-blue-400 transition-colors" title="Helpful"><ThumbsUp size={12} /></button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 flex-row"
              >
                <div className="flex-shrink-0 mt-1">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Bot size={18} className="text-white" />
                  </div>
                </div>
                <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-3xl rounded-tl-sm px-6 py-5 backdrop-blur-sm shadow-sm flex items-center h-[52px]">
                  <div className="flex gap-1.5 items-center">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-blue-500" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-blue-500" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-blue-500" />
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Empty space at bottom to ensure last message is fully visible above input */}
            <div className="h-4" />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      <AnimatePresence>
        {showScroll && (
          <motion.button 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToBottom} 
            className="absolute bottom-28 right-6 p-3 rounded-full shadow-xl shadow-black/50 z-20 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-colors"
          >
            <ArrowDown size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-28 left-0 right-0 mx-auto w-fit max-w-[90%] z-30"
          >
            <div className="px-5 py-3 rounded-xl text-sm flex items-center gap-3 bg-red-950/90 text-red-300 border border-red-900/50 shadow-2xl backdrop-blur-xl">
              <AlertCircle size={18} className="text-red-400" />
              <span className="font-medium">{error}</span>
              <button onClick={() => setError('')} className="ml-2 text-red-400 hover:text-red-200 p-1">×</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="px-4 md:px-8 pb-6 pt-2 z-20 relative">
        <div className="max-w-4xl mx-auto relative group">
          {/* Subtle glow behind input */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-3xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative flex items-end gap-3 bg-zinc-900 border border-zinc-800 rounded-3xl p-2 pl-4 shadow-xl focus-within:border-zinc-700 focus-within:bg-zinc-900/90 transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={rateLimited ? 'Please wait...' : 'Message Tarik Bhai AI...'}
              disabled={rateLimited}
              rows={1}
              className="flex-1 max-h-[150px] py-3 bg-transparent resize-none text-[15px] text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all overflow-y-auto"
              onInput={e => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 150) + 'px';
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading || rateLimited}
              className="p-3.5 rounded-2xl font-medium transition-all flex-shrink-0 disabled:opacity-30 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50 active:scale-95 mb-0.5"
            >
              <Send size={18} className="ml-0.5" />
            </button>
          </div>
        </div>
        <p className="text-center text-xs mt-4 text-zinc-600 font-medium flex items-center justify-center gap-1.5">
          <Shield size={12} /> Secure Connection • Powered by Tarik Bhai AI
        </p>
      </div>
    </div>
  );
}
