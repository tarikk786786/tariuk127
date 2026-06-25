import { useState, useEffect } from 'react';
import { LayoutDashboard, MessageSquare, Users, Settings as SettingsIcon, Shield, LogOut, Zap, Menu, X, Bell, ToggleLeft, ToggleRight, Phone, Webhook } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AdminDashboard from './AdminDashboard';
import AdminChats from './AdminChats';
import AdminUsers from './AdminUsers';
import AdminSettings from './Settings';
import AdminRules from './Rules';

interface AdminLayoutProps {
  token: string;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chats', label: 'Live Chats', icon: MessageSquare },
  { id: 'whatsapp', label: 'WhatsApp Bot', icon: Phone },
  { id: 'users', label: 'Users & Quotas', icon: Users },
  { id: 'settings', label: 'System Settings', icon: SettingsIcon },
];

export default function AdminLayout({ token, onLogout }: AdminLayoutProps) {
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [maintenance, setMaintenance] = useState(false);

  const getApiUrl = (path: string) => {
    const backendUrl = import.meta.env.DEV ? "" : "https://wp-ai-1.onrender.com";
    return `${backendUrl}${path}`;
  };

  useEffect(() => {
    fetch(getApiUrl('/api/admin/analytics'), { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.maintenance !== undefined) setMaintenance(d.maintenance); })
      .catch(() => {});
  }, [token]);

  const toggleMaintenance = async () => {
    try {
      const res = await fetch(getApiUrl('/api/admin/maintenance'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ enabled: !maintenance })
      });
      if (res.ok) setMaintenance(!maintenance);
    } catch {}
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <AdminDashboard token={token} />;
      case 'chats': return <AdminChats token={token} />;
      case 'whatsapp': return <AdminRules />;
      case 'users': return <AdminUsers token={token} />;
      case 'settings': return <AdminSettings token={token} />;
      default: return <AdminDashboard token={token} />;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin-token');
    onLogout();
  };

  return (
    <div className="h-screen flex bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 md:hidden" 
            onClick={() => setSidebarOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed md:relative z-40 h-full w-72 bg-zinc-950/50 backdrop-blur-2xl border-r border-zinc-800/80 flex flex-col transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Logo */}
        <div className="p-6 border-b border-zinc-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Zap size={20} className="text-white fill-white/20" />
              </div>
              <div>
                <h2 className="font-bold text-base text-zinc-100 tracking-tight">Tarik Bhai AI</h2>
                <span className="text-[11px] text-blue-400 font-semibold tracking-widest uppercase">Admin Panel</span>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          <div className="text-xs font-semibold text-zinc-500 tracking-wider uppercase mb-3 px-3">Menu</div>
          {NAV_ITEMS.map(item => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80'
                }`}
              >
                {isActive && (
                  <motion.div layoutId="activeNav" className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border border-blue-500/30 rounded-xl" />
                )}
                <item.icon size={18} className={`relative z-10 transition-colors ${isActive ? 'text-blue-400' : 'group-hover:text-zinc-300'}`} />
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-zinc-800/80 space-y-2 bg-zinc-950/80">
          {/* Maintenance Toggle */}
          <button
            onClick={toggleMaintenance}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              maintenance ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'text-zinc-400 hover:bg-zinc-900 border border-transparent hover:border-zinc-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <Webhook size={18} />
              <span>Maintenance</span>
            </div>
            {maintenance ? <ToggleRight size={20} className="text-orange-400" /> : <ToggleLeft size={20} className="text-zinc-600" />}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all border border-transparent hover:border-red-500/20"
          >
            <LogOut size={18} />
            Secure Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 -ml-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors">
              <Menu size={20} />
            </button>
            <h1 className="font-bold text-xl text-zinc-100">{NAV_ITEMS.find(i => i.id === currentView)?.label || 'Dashboard'}</h1>
          </div>
          <div className="flex items-center gap-4">
            {maintenance && (
              <span className="animate-pulse flex items-center gap-2 text-xs bg-orange-500/10 text-orange-400 px-3 py-1.5 rounded-full border border-orange-500/20 font-semibold shadow-[0_0_10px_rgba(249,115,22,0.1)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                </span>
                MAINTENANCE MODE
              </span>
            )}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
              <Shield size={14} className="text-blue-400" />
              <span className="text-xs text-zinc-300 font-medium hidden sm:inline">Administrator</span>
            </div>
          </div>
        </header>

        {/* Content Area with smooth transition */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 scroll-smooth">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {renderView()}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
