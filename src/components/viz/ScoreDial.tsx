"use client";

import { motion } from "framer-motion";
import { useCountUp } from "@/hooks/useCountUp";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { BAND_LABEL } from "@/lib/format";
import { bandFromScore, bandTone } from "@/lib/risk";
import { cn } from "@/lib/cn";

const TONE_VAR: Record<string, string> = {
  critical: "--risk-critical",
  high: "--risk-high",
  medium: "--risk-medium",
  low: "--risk-low",
  info: "--risk-resolved",
};

export function ScoreDial({
  score,
  confidence,
  size = 200,
  label = "Privacy posture",
  className,
}: {
  score: number;
  confidence?: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const animatedScore = useCountUp(score, 1100);
  const band = bandFromScore(score);
  const tone = bandTone(band);
  const colorVar = TONE_VAR[tone] ?? "--risk-medium";

  const stroke = 12;
  const radius = 50 - stroke / 2;
  const circumference = 2 * Math.PI * radius;
  const sweep = 0.75; // three-quarter dial
  const arcLength = circumference * sweep;
  const progress = (Math.max(0, Math.min(100, score)) / 100) * arcLength;

  return (
    <figure className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${label}: ${score} out of 100, ${BAND_LABEL[band]}`}>
          <g transform="rotate(135 50 50)">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="rgb(var(--bg-sunken))"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${circumference}`}
            />
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={`rgb(var(${colorVar}))`}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${progress} ${circumference}`}
              initial={reduced ? false : { strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${progress} ${circumference}` }}
              transition={{ duration: reduced ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
            />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular font-display text-5xl font-semibold leading-none text-ink">
            {animatedScore}
          </span>
          <span className="mt-1 text-2xs uppercase tracking-[0.14em] text-ink-tertiary">/ 100</span>
        </div>
      </div>
      <figcaption className="mt-2 text-center">
        <span
          className="block text-sm font-semibold"
          style={{ color: `rgb(var(${colorVar}))` }}
        >
          {BAND_LABEL[band]}
        </span>
        {typeof confidence === "number" ? (
          <span className="tabular mt-0.5 block text-xs text-ink-tertiary">
            Assessment confidence {confidence.toFixed(2)}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
