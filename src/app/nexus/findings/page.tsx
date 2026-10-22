import type { Metadata } from "next";
import { FindingsWorkspace } from "@/features/findings/FindingsWorkspace";

export const metadata: Metadata = { title: "Findings" };

export default function FindingsPage() {
  return <FindingsWorkspace />;
}
