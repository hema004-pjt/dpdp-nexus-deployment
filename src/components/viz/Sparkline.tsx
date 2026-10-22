"use client";

import { smoothPath, tokenColor } from "@/components/viz/chartUtils";

export function Sparkline({
  values,
  colorToken = "--chart-1",
  width = 120,
  height = 32,
  label,
}: {
  values: number[];
  colorToken?: string;
  width?: number;
  height?: number;
  label: string;
}) {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  const points = values.map((value, index) => ({
    x: (index / Math.max(1, values.length - 1)) * width,
    y: height - 2 - ((value - min) / range) * (height - 4),
  }));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <path
        d={smoothPath(points)}
        fill="none"
        stroke={tokenColor(colorToken)}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r={2.2}
        fill={tokenColor(colorToken)}
      />
    </svg>
  );
}
