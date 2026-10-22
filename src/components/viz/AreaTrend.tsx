"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { niceTicks, smoothPath, tokenColor } from "@/components/viz/chartUtils";
import type { MultiSeries } from "@/types";
import { cn } from "@/lib/cn";

const W = 760;
const H = 280;
const PAD = { top: 16, right: 18, bottom: 30, left: 38 };

export function AreaTrend({
  series,
  hiddenSeries = [],
  onToggleSeries,
  yLabel = "Score",
  className,
  summary,
}: {
  series: MultiSeries[];
  hiddenSeries?: string[];
  onToggleSeries?: (name: string) => void;
  yLabel?: string;
  className?: string;
  summary?: string;
}) {
  const reduced = useReducedMotionSafe();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const visible = series.filter((item) => !hiddenSeries.includes(item.name));
  const labels = series[0]?.points.map((point) => point.label) ?? [];

  const { min, max, ticks } = useMemo(() => {
    const values = visible.flatMap((item) => item.points.map((point) => point.value));
    const lo = values.length ? Math.min(...values) : 0;
    const hi = values.length ? Math.max(...values) : 100;
    const padded = Math.max(2, (hi - lo) * 0.15);
    const bottom = Math.max(0, Math.floor(lo - padded));
    const top = Math.ceil(hi + padded);
    return { min: bottom, max: top, ticks: niceTicks(bottom, top, 4) };
  }, [visible]);

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const xAt = (index: number) =>
    PAD.left + (labels.length <= 1 ? plotW / 2 : (index / (labels.length - 1)) * plotW);
  const yAt = (value: number) =>
    PAD.top + plotH - ((value - min) / Math.max(1, max - min)) * plotH;

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || labels.length === 0) return;
    const relative = ((event.clientX - rect.left) / rect.width) * W;
    const ratio = (relative - PAD.left) / plotW;
    const index = Math.round(ratio * (labels.length - 1));
    setHoverIndex(Math.max(0, Math.min(labels.length - 1, index)));
  };

  return (
    <figure className={cn("w-full", className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={summary ?? `${yLabel} trend chart`}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        {/* grid */}
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yAt(tick)}
              y2={yAt(tick)}
              stroke="rgb(var(--border-subtle))"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={yAt(tick) + 3.5}
              textAnchor="end"
              className="tabular"
              fill="rgb(var(--text-tertiary))"
              fontSize={10}
            >
              {tick}
            </text>
          </g>
        ))}

        {/* x labels */}
        {labels.map((label, index) =>
          index % Math.ceil(labels.length / 12) === 0 ? (
            <text
              key={label}
              x={xAt(index)}
              y={H - 10}
              textAnchor="middle"
              fill="rgb(var(--text-tertiary))"
              fontSize={10}
            >
              {label}
            </text>
          ) : null,
        )}

        {/* series */}
        {visible.map((item, seriesIndex) => {
          const points = item.points.map((point, index) => ({
            x: xAt(index),
            y: yAt(point.value),
          }));
          const line = smoothPath(points);
          const area = `${line} L${points[points.length - 1]?.x ?? 0},${PAD.top + plotH} L${points[0]?.x ?? 0},${PAD.top + plotH} Z`;
          const color = tokenColor(item.colorToken);
          return (
            <g key={item.name}>
              <motion.path
                d={area}
                fill={color}
                fillOpacity={0.08}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: seriesIndex * 0.08 }}
              />
              <motion.path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.9, ease: [0.16, 1, 0.3, 1], delay: seriesIndex * 0.08 }}
              />
              {hoverIndex !== null && points[hoverIndex] ? (
                <circle
                  cx={points[hoverIndex].x}
                  cy={points[hoverIndex].y}
                  r={4}
                  fill="rgb(var(--surface))"
                  stroke={color}
                  strokeWidth={2}
                />
              ) : null}
            </g>
          );
        })}

        {/* hover guide */}
        {hoverIndex !== null ? (
          <line
            x1={xAt(hoverIndex)}
            x2={xAt(hoverIndex)}
            y1={PAD.top}
            y2={PAD.top + plotH}
            stroke="rgb(var(--border-strong))"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ) : null}
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {series.map((item) => {
          const isHidden = hiddenSeries.includes(item.name);
          const value =
            hoverIndex !== null ? item.points[hoverIndex]?.value : item.points[item.points.length - 1]?.value;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onToggleSeries?.(item.name)}
              disabled={!onToggleSeries}
              aria-pressed={!isHidden}
              className={cn(
                "inline-flex items-center gap-2 rounded px-1 py-0.5 text-xs transition-opacity",
                onToggleSeries && "cursor-pointer hover:bg-subtle",
                isHidden && "opacity-40",
              )}
            >
              <span
                aria-hidden
                className="h-2 w-2 rounded-full"
                style={{ background: tokenColor(item.colorToken) }}
              />
              <span className="text-ink-secondary">{item.name}</span>
              <span className="tabular font-medium text-ink">{value}</span>
            </button>
          );
        })}
        {hoverIndex !== null ? (
          <span className="ml-auto text-xs text-ink-tertiary">{labels[hoverIndex]}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}
