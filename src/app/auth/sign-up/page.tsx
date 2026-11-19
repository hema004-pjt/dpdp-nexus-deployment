"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/layouts/AuthShell";
import { routes } from "@/config/routes";
import { SignUpForm } from "@/features/auth/AuthForms";
import { useAuth } from "@/contexts/AuthContext";

export default function SignUpPage() {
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
