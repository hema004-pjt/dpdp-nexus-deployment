import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { VerifyForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "Verify Account" };

export default function VerifyPage() {
  return (
    <AuthShell
      title="Verify your email"
      description="A six-digit code would normally arrive in your inbox. In this build, any six digits continue."
      footer={
        <Link href={routes.signIn} className="font-medium text-ink underline underline-offset-2">
          Use a different account
        </Link>
      }
    >
      <VerifyForm />
    </AuthShell>
  );
}
