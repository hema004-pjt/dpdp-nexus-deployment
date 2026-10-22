"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { useService } from "@/hooks/useService";
import { formatDateTime, relativeTime, titleCase } from "@/lib/format";
import { listNotifications, markNotificationRead } from "@/services/notificationService";
import type { NotificationKind } from "@/types";
import { cn } from "@/lib/cn";

const KIND_TONE: Record<NotificationKind, "neutral" | "critical" | "medium" | "success" | "evidence"> = {
  assessment_complete: "neutral",
  finding_detected: "critical",
  policy_changed: "medium",
  task_overdue: "medium",
  issue_resolved: "success",
  new_evidence: "evidence",
};

export function NotificationsPage() {
  const { data, loading } = useService(() => listNotifications(), []);
  const { push } = useToast();
  const [readIds, setReadIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const items = useMemo(() => {
    const list = (data ?? []).map((item) => ({
      ...item,
      read: item.read || readIds.includes(item.id),
    }));
    return filter === "unread" ? list.filter((item) => !item.read) : list;
  }, [data, readIds, filter]);

  const unreadCount = (data ?? []).filter(
    (item) => !item.read && !readIds.includes(item.id),
  ).length;

  const markAll = async () => {
    const ids = (data ?? []).filter((item) => !item.read).map((item) => item.id);
    await Promise.all(ids.map((id) => markNotificationRead(id)));
    setReadIds((current) => Array.from(new Set([...current, ...ids])));
    push({ tone: "success", title: "All notifications marked as read" });
  };

  if (loading) return <SkeletonBlock rows={8} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Notifications"
        description="Assessment completions, new findings, policy changes, overdue tasks, resolutions and new evidence."
        meta={
          <>
            <DemoBadge />
            <Badge tone={unreadCount > 0 ? "high" : "success"}>{unreadCount} unread</Badge>
          </>
        }
        actions={
          <Button
            variant="secondary"
            onClick={() => void markAll()}
            disabled={unreadCount === 0}
            iconLeft={<CheckCheck className="h-4 w-4" />}
          >
            Mark all read
          </Button>
        }
      />

      <Segmented
        label="Notification filter"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "unread", label: `Unread (${unreadCount})` },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Nothing unread"
          description="You are up to date with everything in this workspace."
        />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                onClick={() => setReadIds((current) => Array.from(new Set([...current, item.id])))}
                className={cn(
                  "flex items-start gap-4 rounded-lg border bg-surface p-4 transition-all duration-base hover:-translate-y-0.5 hover:shadow-sm",
                  item.read ? "border-line" : "border-burnt/30 bg-saffron/5",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    item.read ? "bg-line-strong" : "bg-burnt",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">{item.title}</span>
                    <Badge tone={KIND_TONE[item.kind]}>{titleCase(item.kind)}</Badge>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-secondary">
                    {item.detail}
                  </span>
                  <span className="mt-1.5 block text-2xs text-ink-tertiary">
                    {relativeTime(item.at)} · {formatDateTime(item.at)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
