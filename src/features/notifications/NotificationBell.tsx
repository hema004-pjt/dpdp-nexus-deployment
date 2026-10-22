"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { relativeTime } from "@/lib/format";
import { listNotifications } from "@/services/notificationService";
import { cn } from "@/lib/cn";

export function NotificationBell() {
  const { data } = useService(() => listNotifications(), []);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const notifications = data ?? [];
  const unread = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className="relative grid h-10 w-10 place-items-center rounded-md text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 ? (
          <span className="tabular absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-risk-high px-1 text-[9px] font-bold text-white">
            {unread}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-12 z-50 w-[min(92vw,360px)] overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-line-subtle px-4 py-2.5">
              <p className="text-sm font-semibold text-ink">Notifications</p>
              <span className="tabular text-xs text-ink-tertiary">{unread} unread</span>
            </div>
            <ul className="scrollbar-slim max-h-[340px] overflow-y-auto">
              {notifications.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex gap-3 border-b border-line-subtle px-4 py-3 transition-colors hover:bg-subtle last:border-0",
                      !item.read && "bg-saffron/6",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        item.read ? "bg-line-strong" : "bg-burnt",
                      )}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                        {item.detail}
                      </span>
                      <span className="mt-1 block text-2xs text-ink-tertiary">
                        {relativeTime(item.at)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={routes.notifications}
              onClick={() => setOpen(false)}
              className="block border-t border-line-subtle bg-subtle px-4 py-2.5 text-center text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              View all notifications
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
