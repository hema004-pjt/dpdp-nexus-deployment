"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export function Tabs({
  items,
  value,
  onChange,
  className,
  size = "md",
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const groupId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = items.findIndex((item) => item.id === value);
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const next = items[(index + delta + items.length) % items.length];
      onChange(next.id);
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']");
      buttons?.[(index + delta + items.length) % items.length]?.focus();
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Sections"
      onKeyDown={onKeyDown}
      className={cn(
        "scrollbar-slim flex items-center gap-1 overflow-x-auto border-b border-line",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            id={`${groupId}-${item.id}`}
            aria-selected={active}
            aria-controls={`${groupId}-${item.id}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative shrink-0 whitespace-nowrap font-medium transition-colors duration-fast",
              size === "sm" ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm",
              active ? "text-ink" : "text-ink-tertiary hover:text-ink-secondary",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              {item.icon}
              {item.label}
              {typeof item.count === "number" ? (
                <span
                  className={cn(
                    "tabular rounded-full px-1.5 py-0.5 text-2xs",
                    active ? "bg-surface-inverse text-ink-inverse" : "bg-subtle text-ink-tertiary",
                  )}
                >
                  {item.count}
                </span>
              ) : null}
            </span>
            {active ? (
              <motion.span
                layoutId={`tab-underline-${groupId}`}
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-burnt"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({
  id,
  active,
  children,
}: {
  id: string;
  active: boolean;
  children: ReactNode;
}) {
  if (!active) return null;
  return (
    <div role="tabpanel" id={`${id}-panel`} tabIndex={0} className="outline-none">
      {children}
    </div>
  );
}
