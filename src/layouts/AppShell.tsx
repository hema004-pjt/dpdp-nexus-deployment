"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, Menu, PanelLeftClose, Search, Sparkles, X } from "lucide-react";
import { ModeBanner } from "@/components/mode/ModeBanner";
import { NexusLogo } from "@/components/brand/NexusLogo";
import { DemoBadge } from "@/components/common/DemoBadge";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { appFooterNav, appNav } from "@/config/nav";
import { routes } from "@/config/routes";
import { AssistantPanel } from "@/features/assistant/AssistantPanel";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { CommandPalette } from "@/features/search/CommandPalette";
import { onSessionExpired } from "@/services/http";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useService } from "@/hooks/useService";
import { getCurrentUserSync } from "@/services/organisationService";

import { listFindings } from "@/services/findingService";
import { listNotifications } from "@/services/notificationService";
import { cn } from "@/lib/cn";
import { useAuth } from "@/contexts/AuthContext";

const demoUser = getCurrentUserSync();

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const currentUser = user || demoUser;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const findings = useService(() => listFindings(), []);
  const notifications = useService(() => listNotifications(), []);

  const badges = useMemo(
    () => ({
      findings: (findings.data ?? []).filter((item) => item.status === "open" || item.status === "review").length,
      notifications: (notifications.data ?? []).filter((item) => !item.read).length,
    }),
    [findings.data, notifications.data],
  );

  useEffect(
    () =>
      onSessionExpired(() => {
        // One redirect, from one place. Individual calls do not each bounce.
        router.replace(`${routes.signIn}?expired=1`);
      }),
    [router],
  );

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  useKeyboardShortcut("k", openPalette, { meta: true, allowInInputs: true });

  const isActive = (href: string) =>
    href === routes.commandCentre ? pathname === href : pathname.startsWith(href);

  const sidebar = (
    <nav aria-label="Workspace" className="flex h-full flex-col">
      <div className={cn("flex items-center gap-2 px-4 py-4", collapsed && "justify-center px-2")}>
        <NexusLogo href={routes.commandCentre} compact={collapsed} markSize={28} />
      </div>

      <div className="scrollbar-slim flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {appNav.map((group) => (
          <div key={group.label}>
            {!collapsed ? (
              <p className="px-2 pb-1.5 text-2xs font-semibold uppercase tracking-[0.13em] text-ink-tertiary">
                {group.label}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden />
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const count = item.badgeKey ? badges[item.badgeKey] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex min-h-10 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors duration-fast",
                        collapsed && "justify-center px-0",
                        active
                          ? "bg-surface-inverse text-ink-inverse"
                          : "text-ink-secondary hover:bg-subtle hover:text-ink",
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                      {!collapsed ? (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {count > 0 ? (
                            <span
                              className={cn(
                                "tabular rounded-full px-1.5 py-0.5 text-2xs font-semibold",
                                active ? "bg-white/15 text-ink-inverse" : "bg-sunken text-ink-tertiary",
                              )}
                            >
                              {count}
                            </span>
                          ) : null}
                        </>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line-subtle p-3">
        <ul className="space-y-0.5">
          {appFooterNav.map((item) => {
            const active = isActive(item.href);
            const count = item.badgeKey ? badges[item.badgeKey] : 0;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex min-h-10 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-surface-inverse text-ink-inverse"
                      : "text-ink-secondary hover:bg-subtle hover:text-ink",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                  {!collapsed ? (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {count > 0 ? (
                        <span className="tabular rounded-full bg-burnt px-1.5 py-0.5 text-2xs font-semibold text-white">
                          {count}
                        </span>
                      ) : null}
                    </>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-canvas">
      {/* desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-surface transition-[width] duration-slow ease-standard lg:block",
          collapsed ? "w-[68px]" : "w-[264px]",
        )}
      >
        {sidebar}
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0"
              style={{ backgroundColor: "rgb(20 19 16 / 0.5)" }}
              aria-hidden
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="absolute inset-y-0 left-0 w-[276px] border-r border-line bg-surface"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute right-2 top-4 grid h-9 w-9 place-items-center rounded-md text-ink-tertiary hover:bg-subtle"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      <div className={cn("transition-[padding] duration-slow", collapsed ? "lg:pl-[68px]" : "lg:pl-[264px]")}>
        <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
          <div className="flex h-[60px] items-center gap-2 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="grid h-10 w-10 place-items-center rounded-md text-ink-secondary hover:bg-subtle lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-10 w-10 place-items-center rounded-md text-ink-secondary hover:bg-subtle lg:grid"
            >
              <PanelLeftClose className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
            </button>

            <button
              type="button"
              onClick={openPalette}
              className="ml-1 flex h-10 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-3 text-left text-sm text-ink-tertiary transition-colors hover:border-line-strong sm:max-w-md"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">Search or ask in plain language…</span>
              <kbd className="ml-auto hidden shrink-0 rounded border border-line bg-subtle px-1.5 py-0.5 text-2xs sm:block">
                ⌘K
              </kbd>
            </button>

            <div className="ml-auto flex items-center gap-1">
              <DemoBadge compact label="Engine Active" className="mr-1 hidden md:inline-flex" />
              <Button
                size="sm"
                variant="secondary"
                iconLeft={<Sparkles className="h-3.5 w-3.5" />}
                onClick={() => setAssistantOpen(true)}
                className="hidden sm:inline-flex"
              >
                Assistant
              </Button>
              <NotificationBell />
              <ThemeToggle />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((value) => !value)}
                  aria-expanded={userMenuOpen}
                  aria-label="Account menu"
                  className="flex h-10 items-center gap-2 rounded-md px-2 text-sm text-ink-secondary hover:bg-subtle"
                >
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.name}
                      className="h-7 w-7 rounded-full object-cover ring-1 ring-line"
                    />
                  ) : (
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-inverse text-2xs font-bold text-ink-inverse">
                      {currentUser.avatarInitials}
                    </span>
                  )}
                  <span className="hidden text-xs font-medium text-ink md:inline-block">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 sm:block" aria-hidden />
                </button>
                <AnimatePresence>
                  {userMenuOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
                    >
                      <div className="border-b border-line-subtle px-4 py-3">
                        <div className="flex items-center gap-3">
                          {currentUser.photoURL ? (
                            <img
                              src={currentUser.photoURL}
                              alt={currentUser.name}
                              className="h-9 w-9 rounded-full object-cover ring-1 ring-line"
                            />
                          ) : (
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-inverse text-xs font-bold text-ink-inverse">
                              {currentUser.avatarInitials}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
                            <p className="truncate text-xs text-ink-tertiary">{currentUser.email}</p>
                          </div>
                        </div>
                      </div>
                      <Link
                        href={routes.settings}
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                      >
                        Settings
                      </Link>
                      <Link
                        href={routes.citizen}
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                      >
                        Switch to Citizen Mode
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await logout();
                          router.push(routes.signIn);
                        }}
                        className="flex w-full items-center gap-2 border-t border-line-subtle px-4 py-2.5 text-sm text-risk-critical hover:bg-subtle"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden />
                        Sign out
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <ModeBanner />

        <main id="main" className="mx-auto w-full max-w-shell px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AssistantPanel open={assistantOpen} onClose={() => setAssistantOpen(false)} />

      {/* mobile assistant trigger */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open Nexus assistant"
        className="fixed bottom-5 right-5 z-40 grid place-items-center rounded-full bg-surface-inverse text-ink-inverse shadow-lg sm:hidden"
        style={{ height: 52, width: 52 }}
      >
        <Sparkles className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
