"use client";

import { motion, AnimatePresence } from "framer-motion";

const PARTICLES = [
  { x: -110, y: -140, rotate: -140, color: "#C6F632", emoji: "🎉" },
  { x: -75, y: -170, rotate: 90, color: "#FF6B6B", emoji: "🔥" },
  { x: -35, y: -155, rotate: -60, color: "#38BDF8", emoji: "✨" },
  { x: 0, y: -185, rotate: 120, color: "#C6F632", emoji: "🪂" },
  { x: 40, y: -160, rotate: -95, color: "#FACC15", emoji: "⭐" },
  { x: 85, y: -175, rotate: 145, color: "#A855F7", emoji: "🏔️" },
  { x: 120, y: -135, rotate: -110, color: "#C6F632", emoji: "🤙" },
  { x: -95, y: -95, rotate: 60, color: "#FB7185", emoji: "⚡" },
  { x: 95, y: -95, rotate: -70, color: "#34D399", emoji: "🌊" },
  { x: -55, y: -120, rotate: 180, color: "#C6F632", emoji: null },
  { x: 55, y: -120, rotate: -180, color: "#0B132B", emoji: null },
  { x: 18, y: -145, rotate: 85, color: "#FF6B6B", emoji: null },
];

export function ConfettiBurst({ triggerKey }: { triggerKey: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {triggerKey > 0 && (
          <div key={triggerKey} className="relative">
            {PARTICLES.map((p, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: p.x * 1.4,
                  y: [0, p.y, p.y + 120],
                  scale: [0.5, 1.2, 0.8],
                  rotate: p.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-0"
              >
                {p.emoji ? (
                  <span className="text-2xl select-none drop-shadow-sm">{p.emoji}</span>
                ) : (
                  <span
                    className="block h-3 w-3 rounded-sm"
                    style={{ backgroundColor: p.color }}
                  />
                )}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
