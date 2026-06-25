import { Users, Construction } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminUsers({ token }: { token: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="glass-panel p-10 rounded-[2rem] border border-zinc-800/80 shadow-2xl relative overflow-hidden group"
      >
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-blue-500/20 transition-all duration-700" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner rotate-3 transition-transform group-hover:rotate-0 duration-500">
              <Users size={32} className="text-blue-500" />
            </div>
            <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center backdrop-blur-md">
              <Construction size={18} className="text-amber-500" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-zinc-100 mb-3 tracking-tight">User Management</h2>
          <div className="w-12 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full mb-5 mx-auto" />
          
          <p className="text-zinc-400 text-sm leading-relaxed max-w-sm mb-6">
            This module is currently under construction. Soon, you'll be able to view user analytics, manage access, block numbers, and intervene manually.
          </p>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-medium text-zinc-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            Coming in v2.1
          </div>
        </div>
      </motion.div>
    </div>
  );
}
