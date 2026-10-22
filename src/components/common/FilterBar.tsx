"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export interface FilterDefinition {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

export function FilterBar({
  query,
  onQueryChange,
  placeholder = "Search…",
  definitions,
  values,
  onFilterChange,
  onClear,
  activeCount,
  trailing,
  resultLabel,
  className,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder?: string;
  definitions: FilterDefinition[];
  values: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onClear: () => void;
  activeCount: number;
  trailing?: ReactNode;
  resultLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <div className="relative min-w-[200px] flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-10 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-tertiary"
        />
      </div>

      {definitions.map((definition) => (
        <select
          key={definition.key}
          value={values[definition.key] ?? "all"}
          onChange={(event) => onFilterChange(definition.key, event.target.value)}
          aria-label={definition.label}
          className="h-10 cursor-pointer rounded-md border border-line bg-surface px-3 text-xs text-ink-secondary"
        >
          {definition.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}

      {activeCount > 0 ? (
        <Button size="sm" variant="ghost" iconLeft={<X className="h-3.5 w-3.5" />} onClick={onClear}>
          Clear ({activeCount})
        </Button>
      ) : null}

      {resultLabel ? (
        <span className="tabular ml-auto text-xs text-ink-tertiary" aria-live="polite">
          {resultLabel}
        </span>
      ) : null}
      {trailing}
    </div>
  );
}
