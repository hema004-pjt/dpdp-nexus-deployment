import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { ResetPasswordForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "Reset Password" };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      description="Set a new password for your workspace."
      footer={
        <Link href={routes.signIn} className="font-medium text-ink underline underline-offset-2">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
