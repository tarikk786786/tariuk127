"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface IntroSequenceProps {
  onComplete: () => void;
}

export default function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    // Check if we've already played the intro in this session
    const hasPlayed = sessionStorage.getItem("introPlayed");
    if (hasPlayed) {
      onComplete();
      return;
    }

    // Sequence timing
    const timers = [
      setTimeout(() => setPhase(1), 1000), // Phase 1: Particle appears -> Phase 2: Ring + INITIALIZING
      setTimeout(() => setPhase(2), 2500), // Phase 2 -> Phase 3: Vortex + QUANTUM CORE ONLINE
      setTimeout(() => setPhase(3), 4000), // Phase 3 -> Phase 4: Logo flash
      setTimeout(() => {
        sessionStorage.setItem("introPlayed", "true");
        onComplete();
      }, 5500), // Phase 4 -> Complete
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  // If already played (or unmounting), render nothing
  if (phase === -1) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 1.5, ease: "easeInOut" } }}
      >
        {/* Subtle radial pulse background */}
        <motion.div 
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.1)_0%,_transparent_50%)]"
          animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Phase 0: Single Particle */}
        {phase === 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.5, 1], opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_20px_#06b6d4]"
          />
        )}

        {/* Phase 1: Ring of Particles + INITIALIZING */}
        {phase === 1 && (
          <motion.div className="relative flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, rotate: 180 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="relative w-40 h-40"
            >
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-violet-400 rounded-full shadow-[0_0_10px_#8b5cf6]"
                  style={{
                    transform: `translate(-50%, -50%) rotate(${i * 30}deg) translateY(-20px)`,
                  }}
                />
              ))}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="absolute mt-48 text-cyan-400 font-mono tracking-[0.5em] text-sm"
            >
              INITIALIZING...
            </motion.div>
          </motion.div>
        )}

        {/* Phase 2: Vortex + QUANTUM CORE ONLINE */}
        {phase === 2 && (
          <motion.div className="relative flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 1, rotate: 180 }}
              animate={{ scale: [1, 0.2, 5], rotate: 720, opacity: [1, 1, 0] }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="relative w-40 h-40 border-4 border-dashed border-cyan-500 rounded-full"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.5 }}
              className="absolute mt-48 text-white font-mono tracking-widest text-lg font-bold shadow-cyan-500/50 text-shadow-sm"
            >
              QUANTUM CORE ONLINE
            </motion.div>
          </motion.div>
        )}

        {/* Phase 3: Flash + Logo */}
        {phase === 3 && (
          <motion.div className="relative flex flex-col items-center justify-center z-10">
            {/* Flash */}
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 bg-white"
              style={{ scale: 100 }} // cover screen
            />
            {/* Logo Text */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-violet-500 tracking-tighter"
            >
              TarikBhai.in
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="mt-4 text-cyan-500 font-mono tracking-[0.3em] text-sm uppercase"
            >
              AI Operating System
            </motion.p>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
