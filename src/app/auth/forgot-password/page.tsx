"use client";

import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { ForgotPasswordForm } from "@/features/auth/AuthForms";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter your registered email and we will send you a secure reset link."
      footer={
        <Link href={routes.signIn} className="font-medium text-ink underline underline-offset-2">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
