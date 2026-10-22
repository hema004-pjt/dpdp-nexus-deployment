"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { polarPoint } from "@/components/viz/chartUtils";
import { cn } from "@/lib/cn";

const ORBIT = [
  { id: "consent", label: "Consent", detail: "Is the choice real, specific and reversible?" },
  { id: "transparency", label: "Transparency", detail: "Does the notice describe what actually happens?" },
  { id: "rights", label: "Rights", detail: "Can a person act on their rights without help?" },
  { id: "retention", label: "Retention", detail: "Does anything ever get deleted?" },
  { id: "security", label: "Security", detail: "Are the safeguards observable, not just claimed?" },
  { id: "children", label: "Children", detail: "Could this service reach a child?" },
  { id: "grievance", label: "Grievance", detail: "Is there a channel, and does it answer?" },
  { id: "sharing", label: "Data Sharing", detail: "Who receives this, and was that disclosed?" },
];

const CX = 250;
const CY = 250;
const RADIUS = 172;

/**
 * THE NEXUS CORE
 * Eight assessment domains orbit a central core. Nodes respond to
 * cursor proximity and the connections pulse toward the centre.
 */
export function NexusCore({ className }: { className?: string }) {
  const reduced = useReducedMotionSafe();
  const svgRef = useRef<SVGSVGElement>(null);
  const rafRef = useRef<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState<string | null>(null);

  const nodes = ORBIT.map((item, index) => ({
    ...item,
    ...polarPoint(CX, CY, RADIUS, (360 / ORBIT.length) * index),
  }));

  const handleMove = useCallback((event: React.MouseEvent<SVGSVGElement>) => {
    if (rafRef.current !== null) return;
    const { clientX, clientY } = event;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPointer({
        x: ((clientX - rect.left) / rect.width) * 500,
        y: ((clientY - rect.top) / rect.height) * 500,
      });
    });
  }, []);

  const proximityOf = (x: number, y: number) => {
    if (!pointer || reduced) return 0;
    const distance = Math.hypot(pointer.x - x, pointer.y - y);
    return Math.max(0, 1 - distance / 140);
  };

  const activeNode = nodes.find((node) => node.id === active);

  return (
    <div className={cn("relative mx-auto w-full max-w-[520px]", className)}>
      <svg
        ref={svgRef}
        viewBox="0 0 500 500"
        className="h-auto w-full"
        onMouseMove={handleMove}
        onMouseLeave={() => setPointer(null)}
        role="img"
        aria-label="The Nexus core: eight privacy assessment domains — consent, transparency, rights, retention, security, children, grievance and data sharing — connected to a central intelligence core."
      >
        {/* orbit rings */}
        {[0.55, 0.78, 1].map((ratio, index) => (
          <circle
            key={ratio}
            cx={CX}
            cy={CY}
            r={RADIUS * ratio}
            fill="none"
            stroke="rgb(var(--border))"
            strokeOpacity={0.5 - index * 0.12}
            strokeWidth={1}
            strokeDasharray={index === 1 ? "2 6" : undefined}
          />
        ))}

        {/* connections */}
        {nodes.map((node, index) => {
          const proximity = proximityOf(node.x, node.y);
          const isActive = active === node.id;
          return (
            <g key={`link-${node.id}`}>
              <line
                x1={CX}
                y1={CY}
                x2={node.x}
                y2={node.y}
                stroke={isActive || proximity > 0.35 ? "rgb(var(--accent-burnt))" : "rgb(var(--border-strong))"}
                strokeWidth={1 + proximity * 1.6}
                strokeOpacity={0.35 + proximity * 0.5}
              />
              {!reduced ? (
                <motion.circle
                  r={2.4}
                  fill="rgb(var(--accent-saffron))"
                  initial={{ opacity: 0 }}
                  animate={{
                    cx: [node.x, CX],
                    cy: [node.y, CY],
                    opacity: [0, 0.9, 0],
                  }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    delay: index * 0.34,
                    ease: "easeInOut",
                  }}
                />
              ) : null}
            </g>
          );
        })}

        {/* core */}
        <circle cx={CX} cy={CY} r={58} fill="rgb(var(--surface-inverse))" />
        {!reduced ? (
          <motion.circle
            cx={CX}
            cy={CY}
            r={58}
            fill="none"
            stroke="rgb(var(--accent-saffron))"
            strokeWidth={1.5}
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: [1, 1.35], opacity: [0.45, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          />
        ) : null}
        <text
          x={CX}
          y={CY + 5}
          textAnchor="middle"
          className="font-display"
          fontSize={22}
          fontWeight={600}
          letterSpacing="3"
          fill="rgb(var(--text-inverse))"
        >
          NEXUS
        </text>

        {/* orbit nodes */}
        {nodes.map((node) => {
          const proximity = proximityOf(node.x, node.y);
          const isActive = active === node.id;
          const scale = 1 + proximity * 0.35 + (isActive ? 0.18 : 0);
          return (
            <g
              key={node.id}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setActive(node.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(node.id)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              role="button"
              aria-label={`${node.label}: ${node.detail}`}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={30 * scale}
                fill="rgb(var(--surface))"
                stroke={isActive || proximity > 0.4 ? "rgb(var(--accent-burnt))" : "rgb(var(--border))"}
                strokeWidth={isActive ? 2 : 1.2}
              />
              <text
                x={node.x}
                y={node.y + 3.5}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={isActive ? 700 : 500}
                fill={isActive ? "rgb(var(--text-primary))" : "rgb(var(--text-secondary))"}
              >
                {node.label.length > 11 ? node.label.split(" ")[0] : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <p
        className="mx-auto mt-2 min-h-[40px] max-w-sm text-center text-sm leading-relaxed text-ink-secondary"
        aria-live="polite"
      >
        {activeNode
          ? activeNode.detail
          : "Eight assessment domains. One evidence trail. Hover a node."}
      </p>
    </div>
  );
}
