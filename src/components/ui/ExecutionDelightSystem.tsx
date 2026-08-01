import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

type AnimationType = "sophisticated-completion";

interface DelightEvent {
  id: string;
  type: AnimationType;
  x: number;
  y: number;
}

export function ExecutionDelightSystem() {
  const shouldReduceMotion = useReducedMotion();
  const [delights, setDelights] = useState<DelightEvent[]>([]);

  useEffect(() => {
    const handleDelight = (e: CustomEvent<{ type: AnimationType, x: number, y: number }>) => {
      if (shouldReduceMotion) return;
      const id = Math.random().toString(36).substr(2, 9);
      setDelights(prev => [...prev, { id, ...e.detail }]);
      setTimeout(() => setDelights(prev => prev.filter(d => d.id !== id)), 2000);
    };

    window.addEventListener("trigger-delight", handleDelight as EventListener);
    return () => {
      window.removeEventListener("trigger-delight", handleDelight as EventListener);
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  const renderSophisticatedCompletion = (delight: DelightEvent) => {
    const particleCount = Math.floor(Math.random() * 6) + 10;
    const particles = Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      angle: (i * 360) / particleCount + Math.random() * 20 - 10,
      distance: 30 + Math.random() * 50,
      size: 4 + Math.random() * 6,
      duration: 0.5 + Math.random() * 0.3
    }));

    return (
      <div key={delight.id} className="fixed pointer-events-none z-[100]" style={{ left: delight.x, top: delight.y }}>
        {particles.map((p) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * p.distance;
          const y = Math.sin(rad) * p.distance;
          const isStar = Math.random() > 0.5;

          return (
            <motion.div
              key={p.id}
              className={cn("absolute rounded-full", isStar ? "bg-emerald-400" : "bg-emerald-300")}
              style={{
                width: p.size,
                height: p.size,
                x: 0,
                y: 0,
                boxShadow: "0 0 8px 2px rgba(16, 185, 129, 0.4)"
              }}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ x, y, scale: 1, opacity: 0 }}
              transition={{ duration: p.duration, ease: "easeOut" }}
            >
              {isStar && (
                <div className="absolute inset-0 bg-white rotate-45 transform scale-x-50" />
              )}
            </motion.div>
          );
        })}
        <motion.div
          className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-emerald-400 flex items-center justify-center bg-emerald-50 dark:bg-emerald-900/30 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.5)]"
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Check className="w-6 h-6 text-emerald-500" />
        </motion.div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <AnimatePresence>
        {delights.map((delight) => {
          if (delight.type === "sophisticated-completion") {
            return renderSophisticatedCompletion(delight);
          }
          return null;
        })}
      </AnimatePresence>
    </div>
  );
}
