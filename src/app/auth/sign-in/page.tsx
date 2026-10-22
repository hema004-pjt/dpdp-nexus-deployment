import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { SignInForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <AuthShell
      title="Sign in"
      description="Open the Anvaya Retail demonstration workspace."
      footer={
        <>
          New to Nexus?{" "}
          <Link href={routes.signUp} className="font-medium text-ink underline underline-offset-2">
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
