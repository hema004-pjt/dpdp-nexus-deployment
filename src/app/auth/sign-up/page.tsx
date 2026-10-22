import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { SignUpForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "Create Account" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Set up a workspace and choose what you want Nexus to help with."
      footer={
        <>
          Already have an account?{" "}
          <Link href={routes.signIn} className="font-medium text-ink underline underline-offset-2">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
