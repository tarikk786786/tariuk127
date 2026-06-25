"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Bot,
  Search,
  Image as ImageIcon,
  Mic,
  Settings,
  LayoutDashboard,
  Database,
  Shield,
  Zap,
  Terminal,
  Globe,
  User,
  X,
  Flame,
  Cpu,
  Workflow,
  Eye,
  FileText,
  BarChart3,
  Activity,
  Sparkles,
} from "lucide-react";
import { ChatModule } from "@/modules/chat/ChatModule";
import ParticleUniverse from "@/components/ParticleUniverse";
import IntroSequence from "@/components/IntroSequence";
import AICoreSphere from "@/components/AICoreSphere";


/* ── MODULE REGISTRY ── */
type ModuleType = {
  id: string;
  name: string;
  icon: React.ReactNode;
  category: string;
  description: string;
  status: "live" | "coming" | "beta";
};

const MODULES: ModuleType[] = [
  { id: "dashboard", name: "Dashboard", icon: <LayoutDashboard size={20} />, category: "Core", description: "System overview & analytics", status: "live" },
  { id: "chat", name: "AI Chat", icon: <MessageSquare size={20} />, category: "Core", description: "Multi-model chat with GODMODE", status: "live" },
  { id: "agents", name: "Agents", icon: <Bot size={20} />, category: "Core", description: "Autonomous AI agents", status: "coming" },
  { id: "rag", name: "Knowledge Base", icon: <Database size={20} />, category: "Core", description: "RAG & vector search", status: "coming" },
  { id: "search", name: "Research", icon: <Search size={20} />, category: "Tools", description: "Deep web research", status: "coming" },
  { id: "browser", name: "Browser", icon: <Globe size={20} />, category: "Tools", description: "AI browser automation", status: "coming" },
  { id: "image", name: "Vision & Image", icon: <ImageIcon size={20} />, category: "Media", description: "Image generation & OCR", status: "coming" },
  { id: "audio", name: "Voice & Audio", icon: <Mic size={20} />, category: "Media", description: "TTS, STT, voice clone", status: "coming" },
  { id: "code", name: "Code Gen", icon: <Terminal size={20} />, category: "Tools", description: "AI code generation", status: "coming" },
  { id: "workflow", name: "Workflows", icon: <Workflow size={20} />, category: "System", description: "Multi-agent orchestration", status: "coming" },
  { id: "mcp", name: "MCP Servers", icon: <Cpu size={20} />, category: "System", description: "Model Context Protocol", status: "coming" },
  { id: "settings", name: "Settings", icon: <Settings size={20} />, category: "System", description: "API keys & config", status: "coming" },
];

/* ── MAIN APP ── */
export default function AIWorkspace() {
  const [activeModule, setActiveModule] = useState<string>("dashboard");
  const [openWindows, setOpenWindows] = useState<string[]>(["dashboard"]);
  const [showIntro, setShowIntro] = useState(true);

  // If we already played intro in this session, skip the render entirely
  // We can just rely on the IntroSequence's internal check but better to manage state here


  const handleOpenModule = (id: string) => {
    if (!openWindows.includes(id)) {
      setOpenWindows((prev) => [...prev, id]);
    }
    setActiveModule(id);
  };

  const handleCloseModule = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newWindows = openWindows.filter((w) => w !== id);
    setOpenWindows(newWindows);
    if (activeModule === id) {
      setActiveModule(
        newWindows.length > 0 ? newWindows[newWindows.length - 1] : ""
      );
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#030304] text-gray-100 overflow-hidden font-sans selection:bg-cyan-500/30">
      {showIntro && <IntroSequence onComplete={() => setShowIntro(false)} />}
      
      {/* Ambient Background */}
      <ParticleUniverse />


      {/* ── SIDEBAR DOCK ── */}
      <nav className="relative z-20 w-[72px] flex flex-col items-center py-5 bg-black/50 backdrop-blur-2xl border-r border-white/[0.06] shrink-0">
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 mb-8 cursor-pointer"
        >
          <Zap size={22} className="text-white" />
        </motion.div>

        {/* Module Icons */}
        <div className="flex-1 w-full flex flex-col items-center gap-1.5 overflow-y-auto px-2 hide-scrollbar">
          {MODULES.map((mod) => {
            const isActive = activeModule === mod.id;
            const isOpen = openWindows.includes(mod.id);
            return (
              <button
                key={mod.id}
                onClick={() => handleOpenModule(mod.id)}
                className={`group relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-white/[0.1] text-cyan-400"
                    : "text-gray-500 hover:text-gray-200 hover:bg-white/[0.04]"
                }`}
              >
                {mod.icon}
                {isActive && (
                  <motion.div
                    layoutId="sidebarActive"
                    className="absolute left-0 w-[3px] h-5 bg-cyan-400 rounded-r-full"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                {isOpen && !isActive && (
                  <div className="absolute left-0 w-[3px] h-1.5 bg-gray-600 rounded-r-full" />
                )}
                {/* Tooltip */}
                <div className="absolute left-[56px] px-2.5 py-1.5 bg-gray-900 text-white text-[11px] font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 border border-white/[0.08] shadow-xl">
                  {mod.name}
                  {mod.status === "coming" && (
                    <span className="ml-1.5 text-[9px] text-yellow-500">
                      SOON
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* User Avatar */}
        <div className="mt-auto pt-3 border-t border-white/[0.06] w-full flex justify-center">
          <button className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-gray-400 hover:text-white transition-colors border border-white/[0.08]">
            <User size={16} />
          </button>
        </div>
      </nav>

      {/* ── MAIN WORKSPACE ── */}
      <main className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
        {/* Tab Bar */}
        <header className="h-12 bg-black/30 backdrop-blur-lg border-b border-white/[0.06] flex items-center px-3 shrink-0 overflow-x-auto hide-scrollbar">
          <AnimatePresence>
            {openWindows.map((id) => {
              const mod = MODULES.find((m) => m.id === id);
              if (!mod) return null;
              const isActive = activeModule === id;
              return (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  key={id}
                >
                  <button
                    onClick={() => setActiveModule(id)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all mr-1 ${
                      isActive
                        ? "bg-white/[0.08] text-white border border-white/[0.08]"
                        : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="opacity-60 scale-75">{mod.icon}</span>
                    <span>{mod.name}</span>
                    {mod.status === "live" && isActive && (
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    )}
                    <div
                      onClick={(e) => handleCloseModule(id, e)}
                      className="ml-1 w-4 h-4 rounded flex items-center justify-center hover:bg-white/[0.1] text-gray-600 hover:text-white transition-colors"
                    >
                      <X size={10} />
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </header>

        {/* Window Content */}
        <div className="flex-1 overflow-hidden relative">
          {activeModule ? (
            <ModuleRenderer moduleId={activeModule} />
          ) : (
            <div className="w-full h-full flex items-center justify-center flex-col text-gray-600 gap-4">
              <Zap size={48} className="opacity-10" />
              <p className="text-sm">Select a module from the dock.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ── MODULE RENDERER ── */
function ModuleRenderer({ moduleId }: { moduleId: string }) {
  const mod = MODULES.find((m) => m.id === moduleId);

  if (moduleId === "chat") {
    return (
      <div className="absolute inset-0 p-4">
        <ChatModule />
      </div>
    );
  }

  if (moduleId === "dashboard") {
    return (
      <div className="absolute inset-0 overflow-y-auto">
        <DashboardModule />
      </div>
    );
  }

  // Placeholder for coming-soon modules
  return (
    <div className="absolute inset-0 bg-[#060608] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-4"
      >
        <div className="w-20 h-20 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto text-gray-500">
          {mod?.icon}
        </div>
        <h2 className="text-xl font-semibold text-gray-300">{mod?.name}</h2>
        <p className="text-sm text-gray-600 max-w-xs mx-auto">
          {mod?.description}. Coming in the next phase of TarikBhai.in OS.
        </p>
        <span className="inline-block px-3 py-1 text-[10px] font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-full uppercase tracking-wider">
          Coming Soon
        </span>
      </motion.div>
    </div>
  );
}

/* ── DASHBOARD MODULE ── */
function DashboardModule() {
  const stats = [
    { title: "AI Providers", value: "3", sub: "OpenAI · Anthropic · Google", icon: <Sparkles className="text-cyan-400" size={20} />, gradient: "from-cyan-500/10 to-blue-500/10" },
    { title: "Models Available", value: "9+", sub: "GPT · Claude · Gemini", icon: <Cpu className="text-violet-400" size={20} />, gradient: "from-violet-500/10 to-purple-500/10" },
    { title: "G0DM0D3", value: "ACTIVE", sub: "5-model parallel race", icon: <Flame className="text-orange-400" size={20} />, gradient: "from-orange-500/10 to-red-500/10" },
    { title: "System Status", value: "Online", sub: "All services healthy", icon: <Shield className="text-green-400" size={20} />, gradient: "from-green-500/10 to-emerald-500/10" },
  ];

  const modules = MODULES.filter((m) => m.id !== "dashboard");

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      {/* Header with AI Core Sphere */}
      <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
        <div className="flex-shrink-0">
          <AICoreSphere state="idle" size={150} />
        </div>
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2">
            Welcome to <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">TarikBhai.in</span>
          </h1>
          <p className="text-gray-400 mt-2 text-lg font-light tracking-wide max-w-xl">
            Your unified AI Operating System — powered by the world's best open-source AI tools, running in a fully interconnected neural environment.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <motion.div
            key={s.title}
            whileHover={{ y: -2 }}
            className={`p-5 rounded-2xl bg-gradient-to-b ${s.gradient} to-transparent border border-white/[0.06] hover:border-white/[0.12] transition-all`}
          >
            <div className="p-2.5 bg-black/40 rounded-xl border border-white/[0.05] w-fit mb-4">
              {s.icon}
            </div>
            <h3 className="text-[11px] text-gray-500 font-medium uppercase tracking-wider">
              {s.title}
            </h3>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{s.value}</span>
            </div>
            <p className="text-[11px] text-gray-600 mt-1">{s.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Module Grid */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {modules.map((mod) => (
            <motion.div
              key={mod.id}
              whileHover={{ scale: 1.01 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.12] cursor-pointer transition-all group"
            >
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-500 group-hover:text-cyan-400 transition-colors">
                {mod.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-200">
                    {mod.name}
                  </h3>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                      mod.status === "live"
                        ? "bg-green-500/15 text-green-400"
                        : mod.status === "beta"
                        ? "bg-blue-500/15 text-blue-400"
                        : "bg-gray-500/15 text-gray-500"
                    }`}
                  >
                    {mod.status}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 mt-0.5 truncate">
                  {mod.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Attribution */}
      <div className="text-center py-6 border-t border-white/[0.04]">
        <p className="text-[10px] text-gray-700 font-mono">
          TarikBhai.in AI OS • Inspired by{" "}
          <span className="text-gray-500">awesome-ai-tools</span> •{" "}
          <span className="text-orange-500/70">G0DM0D3</span> multi-model engine • Built with Next.js + Vercel AI SDK
        </p>
      </div>
    </div>
  );
}
