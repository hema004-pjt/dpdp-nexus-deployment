import { endpoints } from "@/config/api";
import { route } from "@/services/mode";
import { apiGet, apiPost } from "@/services/http";
import { demoMonitoringEvents, demoNotifications } from "@/data/platform";
import { demoResolve } from "@/lib/async";
import type { AppNotification, MonitoringEvent } from "@/types";

/** STAGE 2 → GET endpoints.notification.list */
export async function listNotifications(): Promise<AppNotification[]> {
  return route(
    () => demoResolve(demoNotifications, 160),
    () => apiGet<AppNotification[]>(endpoints.notification.list),
    true,
  );
}

/** STAGE 2 → POST endpoints.notification.read(id) */
export async function markNotificationRead(id: string): Promise<{ id: string; read: true }> {
  return route(
    () => demoResolve({ id, read: true as const }, 140),
    async () => {
      await apiPost(endpoints.notification.read(id));
      return { id, read: true as const };
    },
    true,
  );
}

/** STAGE 2 → GET endpoints.monitoring.events */
export async function listMonitoringEvents(): Promise<MonitoringEvent[]> {
  return demoResolve(demoMonitoringEvents, 180);
}
