import type { HTMLAttributes, ReactNode, ThHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function TableWrap({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "scrollbar-slim w-full overflow-x-auto rounded-lg border border-line bg-surface",
        className,
      )}
      {...rest}
    />
  );
}

export function Table({ className, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return <table className={cn("w-full min-w-[720px] border-collapse text-sm", className)} {...rest} />;
}

export function Th({
  className,
  sort,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement> & { sort?: "ascending" | "descending" | "none" }) {
  return (
    <th
      scope="col"
      aria-sort={sort}
      className={cn(
        "sticky top-0 z-10 border-b border-line bg-subtle px-4 py-2.5 text-left text-2xs font-semibold uppercase tracking-[0.1em] text-ink-tertiary",
        className,
      )}
      {...rest}
    />
  );
}

export function Td({ className, ...rest }: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn("border-b border-line-subtle px-4 py-3 align-top text-ink-secondary", className)}
      {...rest}
    />
  );
}

export function Tr({
  className,
  selected,
  ...rest
}: HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) {
  return (
    <tr
      className={cn(
        "transition-colors duration-fast hover:bg-subtle/70",
        selected && "bg-saffron/8",
        className,
      )}
      {...rest}
    />
  );
}

export function TableCaption({ children }: { children: ReactNode }) {
  return <caption className="sr-only">{children}</caption>;
}
