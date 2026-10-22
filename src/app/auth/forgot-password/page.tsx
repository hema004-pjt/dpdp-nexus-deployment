import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { ForgotPasswordForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "Forgot Password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter the email on the account and we will describe what would happen next."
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
