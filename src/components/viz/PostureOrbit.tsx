"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { arcPath, polarPoint, tokenColor } from "@/components/viz/chartUtils";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { cn } from "@/lib/cn";

export interface PostureSegment {
  id: string;
  label: string;
  score: number;
  findings: number;
  colorToken: string;
}

/**
 * PRIVACY POSTURE ORBIT
 * Eight requirement areas rendered as radial segments. Arc length is
 * fixed; radius encodes score, so a short arc is visibly a weak area
 * even without colour.
 */
export function PostureOrbit({
  segments,
  activeId,
  onActivate,
  size = 340,
  className,
}: {
  segments: PostureSegment[];
  activeId: string | null;
  onActivate: (id: string | null) => void;
  size?: number;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const [hovered, setHovered] = useState<string | null>(null);
  const current = hovered ?? activeId;

  const cx = 200;
  const cy = 200;
  const rInner = 76;
  const rMax = 168;
  const gap = 3;
  const step = 360 / segments.length;

  return (
    <div className={cn("relative mx-auto", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 400 400" width={size} height={size} role="img" aria-label="Privacy posture by requirement area">
        {/* reference rings */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <circle
            key={ratio}
            cx={cx}
            cy={cy}
            r={rInner + (rMax - rInner) * ratio}
            fill="none"
            stroke="rgb(var(--border-subtle))"
            strokeWidth={1}
          />
        ))}

        {segments.map((segment, index) => {
          const start = index * step + gap / 2;
          const end = (index + 1) * step - gap / 2;
          const radius = rInner + (rMax - rInner) * (segment.score / 100);
          const isActive = current === segment.id;
          const mid = (start + end) / 2;
          const labelPoint = polarPoint(cx, cy, rMax + 16, mid);

          return (
            <g key={segment.id}>
              <path
                d={arcPath(cx, cy, rInner, rMax, start, end)}
                fill="rgb(var(--bg-sunken))"
                fillOpacity={0.5}
              />
              <motion.path
                d={arcPath(cx, cy, rInner, radius, start, end)}
                fill={tokenColor(segment.colorToken)}
                fillOpacity={isActive ? 1 : current ? 0.45 : 0.85}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: reduced ? 0 : index * 0.05 }}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHovered(segment.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onActivate(activeId === segment.id ? null : segment.id)}
              />
              <text
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor={labelPoint.x > cx + 4 ? "start" : labelPoint.x < cx - 4 ? "end" : "middle"}
                dominantBaseline="middle"
                fontSize={10.5}
                fontWeight={isActive ? 700 : 500}
                fill={isActive ? "rgb(var(--text-primary))" : "rgb(var(--text-tertiary))"}
              >
                {segment.label}
              </text>
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={rInner - 6} fill="rgb(var(--surface))" stroke="rgb(var(--border))" />
      </svg>

      {/* centre readout */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-32 text-center">
          {current ? (
            (() => {
              const segment = segments.find((item) => item.id === current)!;
              return (
                <>
                  <p className="tabular font-display text-3xl font-semibold leading-none text-ink">
                    {segment.score}
                  </p>
                  <p className="mt-1 text-2xs font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                    {segment.label}
                  </p>
                  <p className="tabular mt-1 text-2xs text-ink-tertiary">
                    {segment.findings} finding{segment.findings === 1 ? "" : "s"}
                  </p>
                </>
              );
            })()
          ) : (
            <>
              <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-ink-tertiary">
                Posture Orbit
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Hover a segment
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
