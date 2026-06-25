"use client";

import React from "react";
import { motion } from "framer-motion";

interface AICoreSphereProps {
  state?: "idle" | "thinking" | "speaking";
  size?: number;
}

export default function AICoreSphere({ state = "idle", size = 200 }: AICoreSphereProps) {
  const isThinking = state === "thinking";
  const isSpeaking = state === "speaking";

  const glowColor = isThinking
    ? "rgba(139, 92, 246, 0.8)" // Violet
    : isSpeaking
    ? "rgba(34, 197, 94, 0.8)" // Green
    : "rgba(6, 182, 212, 0.6)"; // Cyan

  const speedMultiplier = isThinking ? 2 : isSpeaking ? 1.5 : 1;
  const pulseScale = isSpeaking ? [1, 1.1, 1] : isThinking ? [1, 1.05, 1] : [0.97, 1.03, 0.97];
  const pulseDuration = isSpeaking ? 0.8 : isThinking ? 1.5 : 4;

  return (
    <div 
      className="relative flex items-center justify-center"
      style={{ width: size, height: size, perspective: "1000px" }}
    >
      {/* Core breathing container */}
      <motion.div
        animate={{ scale: pulseScale }}
        transition={{ duration: pulseDuration, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Inner Core Glow */}
        <div
          className="absolute rounded-full"
          style={{
            width: size * 0.4,
            height: size * 0.4,
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
            boxShadow: `0 0 ${size * 0.5}px ${glowColor}, inset 0 0 ${size * 0.2}px white`,
            filter: "blur(4px)",
            transition: "all 0.5s ease"
          }}
        />

        {/* Ring 1 (X-axis) */}
        <motion.div
          animate={{ rotateX: [0, 360], rotateY: [0, 180] }}
          transition={{ duration: 15 / speedMultiplier, repeat: Infinity, ease: "linear" }}
          className="absolute rounded-full border border-cyan-500/30"
          style={{
            width: size * 0.8,
            height: size * 0.8,
            borderWidth: isThinking ? "2px" : "1px",
            borderStyle: isThinking ? "dashed" : "solid",
          }}
        />

        {/* Ring 2 (Y-axis) */}
        <motion.div
          animate={{ rotateY: [0, 360], rotateZ: [0, 180] }}
          transition={{ duration: 20 / speedMultiplier, repeat: Infinity, ease: "linear" }}
          className="absolute rounded-full border border-violet-500/40"
          style={{
            width: size * 0.9,
            height: size * 0.9,
            borderWidth: "1px",
            boxShadow: "inset 0 0 20px rgba(139, 92, 246, 0.2)",
          }}
        />

        {/* Ring 3 (Z-axis) */}
        <motion.div
          animate={{ rotateZ: [0, 360], rotateX: [0, 180] }}
          transition={{ duration: 25 / speedMultiplier, repeat: Infinity, ease: "linear" }}
          className="absolute rounded-full border border-blue-500/30"
          style={{
            width: size,
            height: size,
            borderWidth: "1px",
          }}
        />

        {/* Outer Energy Field (Speaking/Thinking) */}
        {(isThinking || isSpeaking) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.1, 1] }}
            transition={{ duration: isSpeaking ? 0.5 : 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute rounded-full border border-white/20"
            style={{ width: size * 1.2, height: size * 1.2 }}
          />
        )}
        
        {/* Floating Symbols */}
        <div className="absolute inset-0 pointer-events-none">
          {['∞', 'Ψ', 'Ω', 'λ', '∇'].map((symbol, i) => (
            <motion.div
              key={i}
              animate={{ 
                rotate: 360,
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.8, 0.3]
              }}
              transition={{ 
                rotate: { duration: (20 + i * 5) / speedMultiplier, repeat: Infinity, ease: "linear" },
                scale: { duration: 3 + i, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 2 + i, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute text-xs font-mono text-cyan-400"
              style={{
                top: '50%',
                left: '50%',
                transformOrigin: `${size * 0.6 * (i % 2 === 0 ? 1 : -1)}px ${size * 0.6 * (i % 2 === 0 ? -1 : 1)}px`,
              }}
            >
              {symbol}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
