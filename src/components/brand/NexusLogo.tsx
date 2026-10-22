import Link from "next/link";
import { NexusMark } from "@/components/brand/NexusMark";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";

export function NexusLogo({
  href = routes.home,
  compact = false,
  className,
  markSize = 30,
  animated = false,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
  markSize?: number;
  animated?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-md", className)}
      aria-label="DPDP Nexus — home"
    >
      <NexusMark size={markSize} animated={animated} className="text-ink" />
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-semibold tracking-[0.14em] text-ink">
            DPDP NEXUS
          </span>
          <span className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.22em] text-ink-tertiary">
            Digital Privacy Intelligence
          </span>
        </span>
      ) : null}
    </Link>
  );
}
