"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { polarPoint } from "@/components/viz/chartUtils";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { severityStyles } from "@/lib/risk";
import type { Severity } from "@/types";
import { cn } from "@/lib/cn";

export interface NetworkNode {
  id: string;
  label: string;
  detail: string;
  group: string;
  severity: Severity;
  weight: number;
}

const SEVERITY_FILL: Record<Severity, string> = {
  critical: "rgb(var(--risk-critical))",
  high: "rgb(var(--risk-high))",
  medium: "rgb(var(--risk-medium))",
  low: "rgb(var(--risk-low))",
  info: "rgb(var(--risk-none))",
};

/**
 * Radial network: the first-party origin at the centre, external
 * services placed around it. Layout is deterministic (no simulation),
 * so the picture is identical on every render.
 */
export function NetworkGraph({
  nodes,
  centreLabel,
  onSelect,
  selectedId,
  className,
}: {
  nodes: NetworkNode[];
  centreLabel: string;
  onSelect?: (id: string | null) => void;
  selectedId?: string | null;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const [hovered, setHovered] = useState<string | null>(null);
  const active = hovered ?? selectedId ?? null;

  const positioned = useMemo(() => {
    const step = 360 / Math.max(1, nodes.length);
    return nodes.map((node, index) => {
      const ring = index % 2 === 0 ? 140 : 176;
      const point = polarPoint(240, 220, ring, index * step + 12);
      return { ...node, ...point, radius: 12 + node.weight * 0.8 };
    });
  }, [nodes]);

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox="0 0 480 440" className="h-auto w-full" role="img" aria-label={`External services observed from ${centreLabel}`}>
        {positioned.map((node, index) => (
          <motion.line
            key={`edge-${node.id}`}
            x1={240}
            y1={220}
            x2={node.x}
            y2={node.y}
            stroke={active === node.id ? SEVERITY_FILL[node.severity] : "rgb(var(--border-strong))"}
            strokeWidth={active === node.id ? 2 : 1}
            strokeOpacity={active && active !== node.id ? 0.25 : 0.7}
            strokeDasharray={node.severity === "critical" || node.severity === "high" ? "4 4" : undefined}
            initial={reduced ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : index * 0.04 }}
          />
        ))}

        {/* centre */}
        <circle cx={240} cy={220} r={40} fill="rgb(var(--surface-inverse))" />
        <text x={240} y={216} textAnchor="middle" fontSize={10} fontWeight={700} fill="rgb(var(--text-inverse))">
          FIRST
        </text>
        <text x={240} y={228} textAnchor="middle" fontSize={10} fontWeight={700} fill="rgb(var(--text-inverse))">
          PARTY
        </text>

        {positioned.map((node, index) => {
          const isActive = active === node.id;
          return (
            <g
              key={node.id}
              style={{ cursor: onSelect ? "pointer" : "default" }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect?.(selectedId === node.id ? null : node.id)}
            >
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={node.radius}
                fill={SEVERITY_FILL[node.severity]}
                fillOpacity={active && !isActive ? 0.35 : 0.92}
                stroke="rgb(var(--surface))"
                strokeWidth={2}
                initial={reduced ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 22, delay: reduced ? 0 : 0.2 + index * 0.04 }}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
              <text
                x={node.x}
                y={node.y + node.radius + 12}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={isActive ? 700 : 500}
                fill={isActive ? "rgb(var(--text-primary))" : "rgb(var(--text-tertiary))"}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="min-h-[52px] rounded-md border border-line bg-subtle px-3 py-2" aria-live="polite">
        {active ? (
          (() => {
            const node = positioned.find((item) => item.id === active)!;
            return (
              <>
                <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <span
                    aria-hidden
                    className={cn("h-2 w-2 rounded-full", severityStyles[node.severity].dot)}
                  />
                  {node.label}
                  <span className="font-normal text-ink-tertiary">· {node.group}</span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{node.detail}</p>
              </>
            );
          })()
        ) : (
          <p className="text-xs text-ink-tertiary">
            Hover or select a node to see what it receives. Dashed connections indicate high or critical risk indicators.
          </p>
        )}
      </div>
    </div>
  );
}
