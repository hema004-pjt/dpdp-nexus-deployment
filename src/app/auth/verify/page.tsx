"use client";

import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { VerifyForm } from "@/features/auth/AuthForms";

export default function VerifyPage() {
  return (
    <AuthShell
      title="Verify your email"
      description="A verification link has been sent to your inbox. Click it to confirm your account."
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
