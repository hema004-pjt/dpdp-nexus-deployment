"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

/**
 * THE NEXUS MARK
 * Four outer nodes — Data, Consent, Governance, Trust — held in a
 * geometric lattice around a single connecting core. No shields.
 */
export function NexusMark({
  size = 32,
  className,
  animated = false,
  title = "DPDP Nexus",
}: {
  size?: number;
  className?: string;
  animated?: boolean;
  title?: string;
}) {
  const reduced = useReducedMotionSafe();
  const active = animated && !reduced;

  const nodes = [
    { cx: 16, cy: 3.6, r: 2.6, label: "Data" },
    { cx: 28.4, cy: 16, r: 2.6, label: "Consent" },
    { cx: 16, cy: 28.4, r: 2.6, label: "Governance" },
    { cx: 3.6, cy: 16, r: 2.6, label: "Trust" },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={title}
      className={cn("shrink-0", className)}
    >
      <title>{title}</title>
      {/* lattice */}
      <path
        d="M16 3.6 L28.4 16 L16 28.4 L3.6 16 Z"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M16 3.6 V28.4 M3.6 16 H28.4"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      {/* orbital hint */}
      <circle cx="16" cy="16" r="9.4" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />

      {/* outer nodes */}
      {nodes.map((node, index) =>
        active ? (
          <motion.circle
            key={node.label}
            cx={node.cx}
            cy={node.cy}
            r={node.r}
            fill="currentColor"
            initial={{ opacity: 0.5, scale: 0.85 }}
            animate={{ opacity: [0.5, 1, 0.5], scale: [0.85, 1, 0.85] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              delay: index * 0.42,
              ease: "easeInOut",
            }}
            style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
          />
        ) : (
          <circle key={node.label} cx={node.cx} cy={node.cy} r={node.r} fill="currentColor" />
        ),
      )}

      {/* core */}
      <path
        d="M16 10.6 L21.4 16 L16 21.4 L10.6 16 Z"
        fill="rgb(var(--accent-burnt))"
      />
      <circle cx="16" cy="16" r="1.7" fill="rgb(var(--bg-canvas))" />
    </svg>
  );
}
