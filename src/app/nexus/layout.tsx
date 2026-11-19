import type { Metadata } from "next";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: { default: "Workspace", template: "%s · DPDP Nexus" },
};

export default function NexusLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}
