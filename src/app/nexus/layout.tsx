import type { Metadata } from "next";
import { AppShell } from "@/layouts/AppShell";

export const metadata: Metadata = {
  title: { default: "Workspace", template: "%s · DPDP Nexus" },
};

export default function NexusLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
