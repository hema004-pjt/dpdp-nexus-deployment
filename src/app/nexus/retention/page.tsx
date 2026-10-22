import type { Metadata } from "next";
import { RetentionMap } from "@/features/governance/RetentionMap";

export const metadata: Metadata = { title: "Retention Map" };

export default function RetentionPage() {
  return <RetentionMap />;
}
