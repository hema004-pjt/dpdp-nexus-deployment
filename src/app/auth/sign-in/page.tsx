"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { SignInForm } from "@/features/auth/AuthForms";
import { useAuth } from "@/contexts/AuthContext";

export default function SignInPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(routes.commandCentre);
    }
  }, [user, loading, router]);

  if (loading || user) return null;

  return (
    <AuthShell
      title="Sign in"
      description="Open the DPDP Nexus compliance workspace."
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
