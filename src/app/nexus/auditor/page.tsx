import type { Metadata } from "next";
import { AuditorView } from "@/features/views/AuditorView";

export const metadata: Metadata = { title: "Auditor View" };

export default function AuditorPage() {
  return <AuditorView />;
}
