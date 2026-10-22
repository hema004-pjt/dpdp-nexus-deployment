import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function KeyValue({
  items,
  columns = 1,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-3",
        columns === 1 ? "grid-cols-1" : columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-2xs font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
            {item.label}
          </dt>
          <dd className="mt-1 break-words text-sm leading-relaxed text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
