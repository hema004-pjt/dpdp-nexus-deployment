import type { Metadata } from "next";
import { ExecutiveView } from "@/features/views/ExecutiveView";

export const metadata: Metadata = { title: "Executive View" };

export default function ExecutivePage() {
  return <ExecutiveView />;
}
