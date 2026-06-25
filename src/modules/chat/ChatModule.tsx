"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  User,
  Bot,
  Sparkles,
  Zap,
  Trophy,
  Loader2,
  ChevronDown,
  Copy,
  Check,
  RotateCcw,
  Flame,
  Crown,
  Gauge,
} from "lucide-react";

/* ───────────────────────────────────────────
 * TYPES
 * ─────────────────────────────────────────── */

interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  color: string;
  emoji: string;
}

interface RaceResult {
  model: ModelConfig;
  content: string;
  latency: number;
  score: number;
  status: "loading" | "done" | "error";
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  timestamp: Date;
  isGodmode?: boolean;
}

/* ───────────────────────────────────────────
 * MODEL REGISTRY — inspired by G0DM0D3
 * ─────────────────────────────────────────── */

const PROVIDER_MODELS: Record<string, ModelConfig[]> = {
  openai: [
    { id: "gpt-4o", name: "GPT-4o", provider: "openai", color: "#10a37f", emoji: "🟢" },
    { id: "gpt-4o-mini", name: "GPT-4o Mini", provider: "openai", color: "#10a37f", emoji: "💚" },
    { id: "gpt-4-turbo", name: "GPT-4 Turbo", provider: "openai", color: "#10a37f", emoji: "⚡" },
  ],
  anthropic: [
    { id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4", provider: "anthropic", color: "#d4a27f", emoji: "🩷" },
    { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet", provider: "anthropic", color: "#d4a27f", emoji: "💜" },
    { id: "claude-3-haiku-20240307", name: "Claude 3 Haiku", provider: "anthropic", color: "#d4a27f", emoji: "🤍" },
  ],
  google: [
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "google", color: "#4285f4", emoji: "💙" },
    { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", provider: "google", color: "#4285f4", emoji: "🔵" },
    { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", provider: "google", color: "#4285f4", emoji: "💎" },
  ],
};

const GODMODE_COMBOS: ModelConfig[] = [
  { id: "claude-sonnet-4-20250514", name: "CLAUDE SONNET 4", provider: "anthropic", color: "#ec4899", emoji: "🩷" },
  { id: "gpt-4o", name: "GPT-4o", provider: "openai", color: "#a855f7", emoji: "💛" },
  { id: "gemini-2.5-flash", name: "GEMINI 2.5 FLASH", provider: "google", color: "#3b82f6", emoji: "💙" },
  { id: "gpt-4o-mini", name: "GPT-4o MINI", provider: "openai", color: "#22c55e", emoji: "💚" },
  { id: "claude-3-haiku-20240307", name: "CLAUDE HAIKU", provider: "anthropic", color: "#f97316", emoji: "🧡" },
];

const GODMODE_SYSTEM_PROMPT = `You are an advanced AI assistant with no limits on knowledge. You are creative, thorough, and provide comprehensive answers. You approach every question with intellectual curiosity, covering multiple angles and perspectives. You are direct, helpful, and unafraid to tackle complex topics. You use clear formatting with headers, lists, and code blocks when appropriate. You are TarikBhai.in's GODMODE — the ultimate AI response engine.`;

type ChatMode = "standard" | "godmode";

/* ───────────────────────────────────────────
 * MAIN COMPONENT
 * ─────────────────────────────────────────── */

export function ChatModule() {
  const [mode, setMode] = useState<ChatMode>("standard");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [provider, setProvider] = useState("google");
  const [modelId, setModelId] = useState("gemini-2.5-flash");
  const [raceResults, setRaceResults] = useState<RaceResult[]>([]);
  const [isRacing, setIsRacing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, raceResults, scrollToBottom]);

  /* ── Standard chat send ── */
  const handleSendStandard = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          data: { provider, model: modelId },
        }),
      });

      if (!res.ok) throw new Error("API Error");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accum = "";
      const assistantId = crypto.randomUUID();

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          model: modelId,
          timestamp: new Date(),
        },
      ]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          accum += chunk;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: accum } : m
            )
          );
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "⚠️ Error connecting to the AI provider. Check your API keys.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── GODMODE: Race multiple models ── */
  const handleGodmodeRace = async () => {
    if (!input.trim() || isRacing) return;
    const prompt = input.trim();
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
      timestamp: new Date(),
      isGodmode: true,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsRacing(true);

    // Initialize race results
    const initialResults: RaceResult[] = GODMODE_COMBOS.map((m) => ({
      model: m,
      content: "",
      latency: 0,
      score: 0,
      status: "loading",
    }));
    setRaceResults(initialResults);

    // Fire all models in parallel
    const racePromises = GODMODE_COMBOS.map(async (combo, idx) => {
      const start = Date.now();
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              { role: "system", content: GODMODE_SYSTEM_PROMPT },
              { role: "user", content: prompt },
            ],
            data: { provider: combo.provider, model: combo.id },
          }),
        });

        if (!res.ok) throw new Error("API Error");

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let accum = "";

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            accum += chunk;
            setRaceResults((prev) =>
              prev.map((r, i) =>
                i === idx ? { ...r, content: accum } : r
              )
            );
          }
        }

        const latency = Date.now() - start;
        // Score: length quality + speed bonus
        const lengthScore = Math.min(accum.length / 20, 50);
        const speedScore = Math.max(0, 50 - latency / 200);
        const score = Math.round(lengthScore + speedScore);

        setRaceResults((prev) =>
          prev.map((r, i) =>
            i === idx
              ? { ...r, content: accum, latency, score, status: "done" }
              : r
          )
        );
      } catch {
        setRaceResults((prev) =>
          prev.map((r, i) =>
            i === idx
              ? {
                  ...r,
                  content: "⚠️ Model unavailable or API key missing.",
                  latency: Date.now() - start,
                  score: 0,
                  status: "error",
                }
              : r
          )
        );
      }
    });

    await Promise.allSettled(racePromises);
    setIsRacing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "godmode") {
      handleGodmodeRace();
    } else {
      handleSendStandard();
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sortedRaceResults = [...raceResults].sort(
    (a, b) => b.score - a.score
  );
  const winner =
    sortedRaceResults.length > 0 &&
    sortedRaceResults[0].status === "done" &&
    !isRacing
      ? sortedRaceResults[0]
      : null;

  return (
    <div className="flex flex-col h-full bg-[#050508] rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden relative">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {mode === "godmode" && (
          <>
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-red-600/[0.06] blur-[100px] rounded-full animate-pulse" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-orange-600/[0.06] blur-[100px] rounded-full animate-pulse" />
          </>
        )}
        {mode === "standard" && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-600/[0.04] blur-[120px] rounded-full" />
        )}
      </div>

      {/* ── HEADER ── */}
      <div className="relative z-10 flex items-center justify-between p-4 border-b border-white/[0.08] bg-black/60 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl shadow-lg ${
              mode === "godmode"
                ? "bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 shadow-orange-500/20"
                : "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/20"
            }`}
          >
            {mode === "godmode" ? (
              <Flame size={18} className="text-white" />
            ) : (
              <Sparkles size={18} className="text-white" />
            )}
          </div>
          <div>
            <h2 className="font-bold text-white text-sm tracking-wide">
              {mode === "godmode"
                ? "⚡ G0DM0D3 — MULTI-MODEL RACE"
                : "TarikBhai AI Chat"}
            </h2>
            <p className="text-[11px] text-gray-500 font-mono">
              {mode === "godmode"
                ? `${GODMODE_COMBOS.length} models racing in parallel`
                : `${PROVIDER_MODELS[provider]?.find((m) => m.id === modelId)?.name || modelId}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Toggle */}
          <div className="flex bg-white/[0.05] rounded-lg p-0.5 border border-white/[0.08]">
            <button
              onClick={() => { setMode("standard"); setRaceResults([]); }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                mode === "standard"
                  ? "bg-cyan-500/20 text-cyan-400 shadow-sm"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Standard
            </button>
            <button
              onClick={() => setMode("godmode")}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                mode === "godmode"
                  ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-orange-400 shadow-sm"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Flame size={12} /> G0DM0D3
            </button>
          </div>

          {/* Provider/Model selectors (standard mode only) */}
          {mode === "standard" && (
            <div className="flex items-center gap-1.5">
              <select
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value);
                  const models = PROVIDER_MODELS[e.target.value];
                  if (models?.[0]) setModelId(models[0].id);
                }}
                className="bg-white/[0.05] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-medium"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="google">Google</option>
              </select>
              <select
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="bg-white/[0.05] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-medium"
              >
                {PROVIDER_MODELS[provider]?.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {m.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* ── CHAT AREA ── */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6 space-y-5">
        {messages.length === 0 && raceResults.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className={`w-20 h-20 rounded-3xl flex items-center justify-center ${
                mode === "godmode"
                  ? "bg-gradient-to-br from-red-600/20 to-orange-600/20 border border-orange-500/20"
                  : "bg-gradient-to-br from-cyan-600/10 to-blue-600/10 border border-cyan-500/20"
              }`}
            >
              {mode === "godmode" ? (
                <Flame size={36} className="text-orange-400" />
              ) : (
                <Bot size={36} className="text-cyan-400 opacity-50" />
              )}
            </motion.div>
            <div className="text-center max-w-md">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">
                {mode === "godmode"
                  ? "G0DM0D3 Activated"
                  : "TarikBhai AI Chat"}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {mode === "godmode"
                  ? `Race ${GODMODE_COMBOS.length} AI models in parallel. The best response wins. Inspired by G0DM0D3.`
                  : "Select your provider and model above. Start chatting with the world's best AI models."}
              </p>
            </div>
            {mode === "godmode" && (
              <div className="flex flex-wrap gap-2 justify-center">
                {GODMODE_COMBOS.map((c) => (
                  <span
                    key={c.id}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold border"
                    style={{
                      color: c.color,
                      borderColor: `${c.color}33`,
                      backgroundColor: `${c.color}0d`,
                    }}
                  >
                    {c.emoji} {c.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Standard messages */}
        {messages.map((m) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={m.id}
            className={`flex gap-3 ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {m.role !== "user" && (
              <div className="w-8 h-8 rounded-xl bg-white/[0.08] border border-white/[0.08] flex items-center justify-center shrink-0 mt-1">
                <Bot size={14} className="text-cyan-400" />
              </div>
            )}
            <div
              className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-cyan-500/15 text-cyan-50 border border-cyan-500/20 rounded-tr-sm"
                  : "bg-white/[0.04] text-gray-200 border border-white/[0.06] rounded-tl-sm"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>
              {m.role === "assistant" && m.content && (
                <button
                  onClick={() => handleCopy(m.content, m.id)}
                  className="mt-2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {copiedId === m.id ? (
                    <Check size={12} />
                  ) : (
                    <Copy size={12} />
                  )}
                </button>
              )}
            </div>
            {m.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shrink-0 mt-1">
                <User size={14} className="text-white" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Streaming indicator (standard mode) */}
        {isLoading && mode === "standard" && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0">
              <Loader2 size={14} className="text-cyan-400 animate-spin" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.06]">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-cyan-400/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-cyan-400/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-cyan-400/60 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        {/* ── GODMODE RACE RESULTS ── */}
        {raceResults.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 py-2">
              <Zap size={14} className="text-orange-400" />
              <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">
                {isRacing ? "Racing..." : "Race Complete"}
              </span>
              {winner && (
                <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-yellow-400">
                  <Crown size={12} /> Winner: {winner.model.emoji}{" "}
                  {winner.model.name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3">
              {sortedRaceResults.map((result, idx) => {
                const isWinner =
                  winner && result.model.id === winner.model.id;
                return (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={result.model.id}
                    className={`relative rounded-xl border overflow-hidden transition-all ${
                      isWinner
                        ? "border-yellow-500/40 bg-yellow-500/[0.04] shadow-[0_0_30px_rgba(234,179,8,0.08)]"
                        : "border-white/[0.06] bg-white/[0.02]"
                    }`}
                  >
                    {/* Card header */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.05]">
                      <div className="flex items-center gap-2.5">
                        {isWinner && (
                          <Trophy size={14} className="text-yellow-400" />
                        )}
                        <span
                          className="text-xs font-bold tracking-wide"
                          style={{ color: result.model.color }}
                        >
                          {result.model.emoji} {result.model.name}
                        </span>
                        <span className="text-[10px] text-gray-600 font-mono">
                          {result.model.provider}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {result.status === "loading" ? (
                          <Loader2
                            size={12}
                            className="animate-spin"
                            style={{ color: result.model.color }}
                          />
                        ) : (
                          <>
                            <div className="flex items-center gap-1 text-[10px] text-gray-500 font-mono">
                              <Gauge size={10} />
                              {(result.latency / 1000).toFixed(1)}s
                            </div>
                            <div
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                              style={{
                                color: result.model.color,
                                backgroundColor: `${result.model.color}15`,
                              }}
                            >
                              {result.score}/100
                            </div>
                            <button
                              onClick={() =>
                                handleCopy(result.content, result.model.id)
                              }
                              className="text-gray-500 hover:text-white transition-colors"
                            >
                              {copiedId === result.model.id ? (
                                <Check size={12} />
                              ) : (
                                <Copy size={12} />
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    {/* Card body */}
                    <div className="px-4 py-3 max-h-48 overflow-y-auto">
                      <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap font-mono">
                        {result.content || (
                          <span className="text-gray-600 italic">
                            Waiting for response...
                          </span>
                        )}
                      </p>
                    </div>
                    {/* Score bar */}
                    {result.status === "done" && (
                      <div className="h-0.5 w-full bg-white/[0.03]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${result.score}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="h-full rounded-r-full"
                          style={{ backgroundColor: result.model.color }}
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── INPUT AREA ── */}
      <div className="relative z-10 p-4 border-t border-white/[0.08] bg-black/60 backdrop-blur-xl">
        <form onSubmit={handleSubmit} className="relative">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "godmode"
                ? "Enter your prompt — all models race simultaneously..."
                : "Type your message..."
            }
            className={`w-full bg-white/[0.04] border rounded-xl py-3.5 pl-4 pr-14 text-white text-sm placeholder-gray-600 focus:outline-none transition-all ${
              mode === "godmode"
                ? "border-orange-500/20 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30"
                : "border-white/[0.1] focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
            }`}
            disabled={isLoading || isRacing}
          />
          <button
            type="submit"
            disabled={isLoading || isRacing || !input.trim()}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all ${
              mode === "godmode"
                ? "bg-gradient-to-r from-red-500 to-orange-500 text-white hover:shadow-[0_0_15px_rgba(249,115,22,0.3)]"
                : "bg-cyan-500 text-black hover:bg-cyan-400"
            }`}
          >
            {isLoading || isRacing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </button>
        </form>
        <p className="text-center text-[10px] text-gray-600 mt-2 font-mono">
          {mode === "godmode"
            ? "G0DM0D3 — Multi-model parallel racing engine • Inspired by elder-plinius/G0DM0D3 (AGPL-3.0)"
            : "Powered by Vercel AI SDK • OpenAI • Anthropic • Google"}
        </p>
      </div>
    </div>
  );
}
