import { useState, useEffect } from 'react';
import { MessageSquare, Users, Zap, TrendingUp, Clock, Bot, Activity, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import AdminRules from './Rules';
import WhatsAppDeviceManager from './WhatsAppDeviceManager';

interface AdminDashboardProps {
  token: string;
}

interface Stats {
  totalChats: number;
  autoRepliesSent: number;
  totalUsers: number;
  activeToday: number;
  whatsappStatus: string;
  uptime: number;
  aiModel: string;
  maintenance: boolean;
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
  const [stats, setStats] = useState<Stats>({
    totalChats: 0, autoRepliesSent: 0, totalUsers: 0, activeToday: 0,
    whatsappStatus: 'offline', uptime: 0, aiModel: 'gemini-2.5-flash', maintenance: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const cards = [
    { label: 'Total Chats', value: stats.totalChats, icon: MessageSquare, color: 'from-blue-500 to-indigo-600', shadowColor: 'shadow-blue-500/20' },
    { label: 'Auto Replies', value: stats.autoRepliesSent, icon: Bot, color: 'from-violet-500 to-fuchsia-600', shadowColor: 'shadow-violet-500/20' },
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'from-emerald-500 to-teal-600', shadowColor: 'shadow-emerald-500/20' },
    { label: 'Active Today', value: stats.activeToday, icon: TrendingUp, color: 'from-amber-500 to-orange-600', shadowColor: 'shadow-amber-500/20' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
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
    <div className="space-y-8 max-w-6xl">
      {/* WhatsApp Device Manager */}
      <div className="mb-8">
        <WhatsAppDeviceManager token={token} />
      </div>

      {/* Embedded WhatsApp Bot Manager */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-4 md:p-6 mb-8"
      >
        <AdminRules />
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
      >
        {cards.map((card, i) => (
          <motion.div 
            variants={item}
            key={i} 
            className="glass-panel glass-panel-hover rounded-2xl p-5 md:p-6 group relative overflow-hidden"
          >
            {/* Subtle glow effect behind card */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${card.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
            
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg ${card.shadowColor}`}>
                <card.icon size={22} className="text-white" />
              </div>
            </div>
            <p className="text-3xl md:text-4xl font-bold text-white tracking-tight">{card.value.toLocaleString()}</p>
            <p className="text-sm text-zinc-400 font-medium mt-1">{card.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* WhatsApp Status */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-zinc-100 tracking-wider uppercase mb-5 flex items-center gap-2">
            <Activity size={16} className="text-blue-500" /> System Metrics
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">WhatsApp Engine</span>
              <span className={`text-xs px-3 py-1 rounded-full font-bold shadow-sm ${
                stats.whatsappStatus === 'online'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
                {stats.whatsappStatus === 'online' ? '● Connected' : '● Disconnected'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">AI Model</span>
              <span className="text-xs bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20 font-mono font-medium">{stats.aiModel}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">Uptime</span>
              <span className="text-sm text-zinc-200 font-semibold flex items-center gap-1.5">
                <Clock size={14} className="text-zinc-500" />
                {formatUptime(stats.uptime)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-zinc-400">Maintenance</span>
              <span className={`text-xs px-3 py-1 rounded-full font-bold shadow-sm ${
                stats.maintenance
                  ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {stats.maintenance ? '🔧 Active' : '✓ Normal'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-zinc-100 tracking-wider uppercase mb-5 flex items-center gap-2">
            <Zap size={16} className="text-amber-500" /> API Configuration
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">API Engine</span>
              <span className="text-sm font-semibold text-zinc-200">OpenRouter + Gemini</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">Fallback System</span>
              <span className="text-sm font-semibold text-zinc-200">Local Brain (Offline)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <span className="text-sm font-medium text-zinc-400">Security Posture</span>
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1.5 font-bold shadow-sm">
                <Shield size={12} /> Protected
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-zinc-400">Rate Limit</span>
              <span className="text-sm font-semibold text-zinc-200">15 req/min per user</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
