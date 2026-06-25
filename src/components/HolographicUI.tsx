"use client";

import React from "react";
import { motion } from "framer-motion";

interface HolographicCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  glow?: "cyan" | "violet" | "orange" | "green";
}

const glowColors = {
  cyan: {
    border: "rgba(6, 182, 212, 0.15)",
    shadow: "0 0 30px rgba(6, 182, 212, 0.06), inset 0 1px 1px rgba(6, 182, 212, 0.08)",
    hoverShadow: "0 0 40px rgba(6, 182, 212, 0.1), 0 0 80px rgba(6, 182, 212, 0.04), inset 0 1px 1px rgba(6, 182, 212, 0.1)",
  },
  violet: {
    border: "rgba(139, 92, 246, 0.15)",
    shadow: "0 0 30px rgba(139, 92, 246, 0.06), inset 0 1px 1px rgba(139, 92, 246, 0.08)",
    hoverShadow: "0 0 40px rgba(139, 92, 246, 0.1), 0 0 80px rgba(139, 92, 246, 0.04), inset 0 1px 1px rgba(139, 92, 246, 0.1)",
  },
  orange: {
    border: "rgba(249, 115, 22, 0.15)",
    shadow: "0 0 30px rgba(249, 115, 22, 0.06), inset 0 1px 1px rgba(249, 115, 22, 0.08)",
    hoverShadow: "0 0 40px rgba(249, 115, 22, 0.1), 0 0 80px rgba(249, 115, 22, 0.04), inset 0 1px 1px rgba(249, 115, 22, 0.1)",
  },
  green: {
    border: "rgba(34, 197, 94, 0.15)",
    shadow: "0 0 30px rgba(34, 197, 94, 0.06), inset 0 1px 1px rgba(34, 197, 94, 0.08)",
    hoverShadow: "0 0 40px rgba(34, 197, 94, 0.1), 0 0 80px rgba(34, 197, 94, 0.04), inset 0 1px 1px rgba(34, 197, 94, 0.1)",
  },
};

export function HolographicCard({
  children,
  className = "",
  delay = 0,
  glow = "cyan",
}: HolographicCardProps) {
  const colors = glowColors[glow];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, scale: 1.01 }}
      className={`relative rounded-2xl overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)",
        border: `1px solid ${colors.border}`,
        boxShadow: colors.shadow,
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Holographic shimmer line */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background:
            "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.04) 55%, transparent 60%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 4s ease-in-out infinite",
        }}
      />
      {/* Top edge light */}
      <div className="absolute top-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      {children}
    </motion.div>
  );
}

/* ── Quantum Text: letter-by-letter materialization ── */
interface QuantumTextProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
}

export function QuantumText({
  text,
  className = "",
  delay = 0,
  speed = 0.03,
}: QuantumTextProps) {
  return (
    <span className={className}>
      {text.split("").map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.3,
            delay: delay + i * speed,
            ease: "easeOut",
          }}
          className="inline-block"
          style={{ minWidth: char === " " ? "0.25em" : undefined }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

/* ── Energy Button ── */
interface EnergyButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
  disabled?: boolean;
}

export function EnergyButton({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}: EnergyButtonProps) {
  const variants = {
    primary: {
      bg: "from-cyan-500 to-blue-600",
      shadow: "shadow-cyan-500/20",
      hoverShadow: "hover:shadow-cyan-500/40",
      ring: "focus:ring-cyan-500/40",
    },
    secondary: {
      bg: "from-white/5 to-white/[0.02]",
      shadow: "shadow-none",
      hoverShadow: "hover:shadow-white/5",
      ring: "focus:ring-white/20",
    },
    danger: {
      bg: "from-red-500 to-orange-600",
      shadow: "shadow-red-500/20",
      hoverShadow: "hover:shadow-red-500/40",
      ring: "focus:ring-red-500/40",
    },
  };

  const v = variants[variant];

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`
        relative overflow-hidden px-5 py-2.5 rounded-xl font-semibold text-sm
        bg-gradient-to-r ${v.bg} ${v.shadow} ${v.hoverShadow}
        shadow-lg transition-shadow duration-300
        focus:outline-none focus:ring-2 ${v.ring}
        disabled:opacity-40 disabled:cursor-not-allowed
        ${variant === "secondary" ? "text-gray-200 border border-white/[0.08]" : "text-white"}
        ${className}
      `}
    >
      {/* Sweep effect on hover */}
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700 pointer-events-none" />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
