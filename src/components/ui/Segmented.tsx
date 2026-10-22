"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/** Prevents `options` from widening the inferred union of `value`. */
type NoInferType<T> = [T][T extends unknown ? 0 : never];

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { value: NoInferType<T>; label: string }[];
  value: T;
  onChange: (next: T) => void;
  label: string;
  className?: string;
}) {
  // The NoInfer wrapper keeps `T` bound to `value`; narrow it back internally.
  const items = options as { value: T; label: string }[];

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex rounded-md border border-line bg-subtle p-0.5", className)}
    >
      {items.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            role="radio"
            aria-checked={active}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "relative min-h-9 rounded-sm px-3 text-xs font-medium transition-colors duration-fast",
              active ? "text-ink" : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`segmented-${label}`}
                className="absolute inset-0 rounded-sm bg-surface shadow-xs"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
