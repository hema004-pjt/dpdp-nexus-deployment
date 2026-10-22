import type { Metadata } from "next";
import { MonitoringTimeline } from "@/features/monitoring/MonitoringTimeline";

export const metadata: Metadata = { title: "Monitoring" };

export default function MonitoringPage() {
  return <MonitoringTimeline />;
}
