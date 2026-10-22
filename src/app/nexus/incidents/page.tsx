import type { Metadata } from "next";
import { IncidentWorkspace } from "@/features/governance/IncidentWorkspace";

export const metadata: Metadata = { title: "Incidents" };

export default function IncidentsPage() {
  return <IncidentWorkspace />;
}
