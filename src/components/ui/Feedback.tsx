"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* ---------------- Skeleton ---------------- */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden rounded-md bg-sunken", className)}
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/45 to-transparent" />
    </div>
  );
}

export function SkeletonBlock({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className={cn("h-4", index === rows - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

/* ---------------- Empty state ---------------- */

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? <div className="text-ink-tertiary">{icon}</div> : null}
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        {description ? (
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-ink-tertiary">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Inline notice ---------------- */

export type NoticeTone = "info" | "warning" | "critical" | "success" | "ai";

const NOTICE_TONE: Record<NoticeTone, { wrap: string; icon: ReactNode }> = {
  info: { wrap: "border-line bg-subtle text-ink-secondary", icon: <Info className="h-4 w-4" /> },
  warning: {
    wrap: "border-risk-medium/30 bg-risk-medium/8 text-ink",
    icon: <TriangleAlert className="h-4 w-4 text-risk-medium" />,
  },
  critical: {
    wrap: "border-risk-critical/30 bg-risk-critical/8 text-ink",
    icon: <TriangleAlert className="h-4 w-4 text-risk-critical" />,
  },
  success: {
    wrap: "border-risk-resolved/30 bg-risk-resolved/8 text-ink",
    icon: <CheckCircle2 className="h-4 w-4 text-risk-resolved" />,
  },
  ai: {
    wrap: "border-ai/30 bg-ai/8 text-ink",
    icon: <Info className="h-4 w-4 text-ai" />,
  },
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const config = NOTICE_TONE[tone];
  return (
    <div className={cn("flex gap-3 rounded-md border px-4 py-3", config.wrap, className)}>
      <span className="mt-0.5 shrink-0" aria-hidden>
        {config.icon}
      </span>
      <div className="min-w-0 text-xs leading-relaxed">
        {title ? <p className="mb-0.5 font-semibold text-ink">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}

/* ---------------- Toasts ---------------- */

interface Toast {
  id: number;
  title: string;
  detail?: string;
  tone: NoticeTone;
}

interface ToastContextValue {
  push: (toast: Omit<Toast, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((toast: Omit<Toast, "id">) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { ...toast, id }]);
    setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="pointer-events-auto"
            >
              <div className="flex items-start gap-3 rounded-md border border-line bg-surface-raised px-4 py-3 shadow-lg">
                <span className="mt-0.5 shrink-0" aria-hidden>
                  {NOTICE_TONE[toast.tone].icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{toast.title}</p>
                  {toast.detail ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                      {toast.detail}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
                  className="-mr-1 -mt-1 grid h-7 w-7 place-items-center rounded text-ink-tertiary hover:bg-subtle hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
