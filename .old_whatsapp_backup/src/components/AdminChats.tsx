import { useState, useEffect } from 'react';
import { MessageSquare, Trash2, Search, RefreshCw, Smartphone, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Chat {
  phone: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  messages: any[];
  mood: string;
}

export default function AdminChats({ token }: { token: string }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchChats(); }, []);

  const fetchChats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/chats', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setChats(data.chats || []); }
    } catch {} finally { setLoading(false); }
  };

  const deleteChat = async (phone: string) => {
    if (!confirm(`Delete all messages for ${phone}?`)) return;
    try {
      await fetch(`/api/chats/${phone}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setChats(prev => prev.filter(c => c.phone !== phone));
    } catch {}
  };

  const filtered = chats.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search) ||
    c.lastMessage?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:max-w-md group">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, phone, or message..."
            className="w-full pl-11 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm"
          />
        </div>
        <button 
          onClick={fetchChats} 
          disabled={loading}
          className="flex items-center gap-2 px-5 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl text-sm text-zinc-300 font-medium transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin text-blue-500' : ''} /> 
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-10 h-10 border-[3px] border-zinc-800 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-zinc-500 text-sm font-medium">Loading active chats...</p>
        </div>
      ) : filtered.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center glass-panel rounded-3xl"
        >
          <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800 shadow-inner">
            <MessageSquare size={28} className="text-zinc-600" />
          </div>
          <h3 className="text-lg font-semibold text-zinc-300 mb-1">No chats found</h3>
          <p className="text-zinc-500 text-sm">{search ? 'Try adjusting your search terms' : 'Your WhatsApp bot has not received any messages yet.'}</p>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          <AnimatePresence>
            {filtered.map((chat) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={chat.phone} 
                className="glass-panel glass-panel-hover rounded-2xl p-5 group flex flex-col justify-between"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 flex items-center justify-center">
                      <Smartphone size={18} className="text-blue-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-zinc-100 text-sm truncate max-w-[150px]">{chat.name || 'Unknown User'}</h3>
                        {chat.mood && chat.mood !== 'neutral' && (
                          <span className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold shadow-sm ${
                            chat.mood === 'happy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            chat.mood === 'angry' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            chat.mood === 'urgent' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>{chat.mood}</span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 font-medium mt-0.5">{chat.phone}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteChat(chat.phone)}
                    className="p-2 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    title="Delete chat history"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <div className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-800/50 mb-4 flex-1">
                  <p className="text-sm text-zinc-300 line-clamp-2 leading-relaxed">{chat.lastMessage}</p>
                </div>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                    <Clock size={12} />
                    <span>{chat.timestamp}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md border border-blue-500/20">
                    {chat.messages?.length || 0} msgs
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
