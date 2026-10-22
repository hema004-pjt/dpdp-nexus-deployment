"use client";

import { useState } from "react";
import type { HeatCell } from "@/types";
import { cn } from "@/lib/cn";

/**
 * Value is encoded by colour *and* printed as a number, so the chart
 * never relies on colour alone to convey meaning.
 */
export function Heatmap({
  cells,
  rows,
  columns,
  className,
}: {
  cells: HeatCell[];
  rows: string[];
  columns: string[];
  className?: string;
}) {
  const [active, setActive] = useState<HeatCell | null>(null);
  const lookup = new Map(cells.map((cell) => [`${cell.row}|${cell.column}`, cell.value]));

  const colourFor = (value: number) => {
    if (value >= 80) return "rgb(var(--risk-resolved) / 0.9)";
    if (value >= 65) return "rgb(var(--risk-low) / 0.85)";
    if (value >= 50) return "rgb(var(--risk-medium) / 0.85)";
    if (value >= 40) return "rgb(var(--risk-high) / 0.85)";
    return "rgb(var(--risk-critical) / 0.9)";
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="scrollbar-slim overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-1">
          <caption className="sr-only">
            Assessment score by domain and requirement area. Higher is better.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-24" />
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="pb-1 text-2xs font-semibold uppercase tracking-[0.08em] text-ink-tertiary"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row}>
                <th
                  scope="row"
                  className="pr-2 text-right font-mono text-xs font-medium text-ink-secondary"
                >
                  {row}
                </th>
                {columns.map((column) => {
                  const value = lookup.get(`${row}|${column}`) ?? 0;
                  const cell = { row, column, value };
                  return (
                    <td key={column} className="p-0">
                      <button
                        type="button"
                        onMouseEnter={() => setActive(cell)}
                        onMouseLeave={() => setActive(null)}
                        onFocus={() => setActive(cell)}
                        onBlur={() => setActive(null)}
                        className="tabular grid h-11 w-full min-w-[64px] place-items-center rounded-sm text-xs font-semibold text-white transition-transform duration-fast hover:scale-[1.04]"
                        style={{ background: colourFor(value) }}
                        aria-label={`${row} · ${column}: ${value} out of 100`}
                      >
                        {value}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 min-h-[18px] text-xs text-ink-tertiary" aria-live="polite">
        {active
          ? `${active.row}.anvayaretail.in · ${active.column} — score ${active.value}/100`
          : "Hover or focus a cell for detail. Higher scores indicate fewer risk indicators."}
      </p>
    </div>
  );
}
