"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NexusMark } from "@/components/brand/NexusMark";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const SIGNALS = [
  { label: "NAME", x: -34, y: -26 },
  { label: "EMAIL", x: 30, y: -32 },
  { label: "PHONE", x: -40, y: 8 },
  { label: "LOCATION", x: 36, y: 14 },
  { label: "COOKIE", x: -26, y: 30 },
  { label: "DEVICE", x: 22, y: 34 },
  { label: "CONSENT", x: -8, y: -40 },
  { label: "RIGHTS", x: 6, y: 42 },
];

/**
 * Privacy signals appear, connect, and converge into the Nexus mark.
 * Total runtime ~2.4s, and it is skipped entirely under reduced motion
 * so nobody is held at a splash screen.
 */
export function OpeningSequence() {
  const reduced = useReducedMotionSafe();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"signals" | "converge">("signals");

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      return;
    }
    const toConverge = setTimeout(() => setPhase("converge"), 1150);
    const toEnd = setTimeout(() => setVisible(false), 2400);
    return () => {
      clearTimeout(toConverge);
      clearTimeout(toEnd);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-canvas"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.4, 0, 1, 1] }}
          aria-hidden
        >
          <div className="relative h-[340px] w-[340px] sm:h-[440px] sm:w-[440px]">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              {SIGNALS.map((signal, index) => (
                <motion.line
                  key={signal.label}
                  x1={50 + signal.x}
                  y1={50 + signal.y}
                  x2={50}
                  y2={50}
                  stroke="rgb(var(--border-strong))"
                  strokeWidth={0.4}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={
                    phase === "signals"
                      ? { pathLength: 1, opacity: 0.7 }
                      : { pathLength: 1, opacity: 0 }
                  }
                  transition={{ duration: 0.5, delay: 0.35 + index * 0.05 }}
                />
              ))}
            </svg>

            {SIGNALS.map((signal, index) => (
              <motion.span
                key={signal.label}
                className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-tertiary sm:text-xs"
                style={{ left: `${50 + signal.x}%`, top: `${50 + signal.y}%` }}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={
                  phase === "signals"
                    ? { opacity: 1, scale: 1, left: `${50 + signal.x}%`, top: `${50 + signal.y}%` }
                    : { opacity: 0, scale: 0.4, left: "50%", top: "50%" }
                }
                transition={{
                  duration: phase === "signals" ? 0.42 : 0.6,
                  delay: phase === "signals" ? index * 0.06 : index * 0.02,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {signal.label}
              </motion.span>
            ))}

            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={
                phase === "converge"
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0.12, scale: 0.86 }
              }
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            >
              <NexusMark size={84} />
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
