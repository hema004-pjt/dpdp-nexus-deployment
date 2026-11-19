"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice, useToast } from "@/components/ui/Feedback";
import { useAuth } from "@/contexts/AuthContext";
import { routes } from "@/config/routes";

export function ProviderButtons() {
  const router = useRouter();
  const { signInWithGoogle } = useAuth();
  const { push } = useToast();
  const [busyGoogle, setBusyGoogle] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setMessage(null);
    setBusyGoogle(true);
    try {
      const user = await signInWithGoogle();
      push({
        tone: "success",
        title: "Signed in with Google",
        detail: `Welcome back, ${user.name}! Opening DPDP Nexus workspace.`,
      });
      router.push(routes.commandCentre);
    } catch (err: any) {
      if (err.code === "auth/popup-closed-by-user") {
        setMessage("Google sign-in popup was closed before completion.");
      } else if (err.code === "auth/popup-blocked") {
        setMessage("Google sign-in popup was blocked by your browser. Please allow popups for this site.");
      } else if (err.code === "auth/cancelled-popup-request") {
        // Ignored
      } else {
        setMessage(err.message || "Failed to authenticate with Google.");
      }
    } finally {
      setBusyGoogle(false);
    }
  };

  const handleMicrosoftNotice = () => {
    setMessage("Microsoft SSO requires active enterprise directory integration. Please use Google or Work Email to sign in.");
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          fullWidth
          loading={busyGoogle}
          onClick={handleGoogleSignIn}
          iconLeft={<GoogleGlyph />}
        >
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          fullWidth
          onClick={handleMicrosoftNotice}
          iconLeft={<MicrosoftGlyph />}
        >
          Continue with Microsoft
        </Button>
      </div>
      {message ? (
        <Notice tone="info" title="Authentication Notice">
          {message}
        </Notice>
      ) : null}
      <div className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-2xs uppercase tracking-[0.12em] text-ink-tertiary">or</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.6Z" />
      <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.3 0-6.1-2.2-7.1-5.3H1.1v3A11.5 11.5 0 0 0 12 23.5Z" />
      <path fill="#FBBC05" d="M4.9 13.5A7 7 0 0 1 4.5 12c0-.5.1-1 .3-1.5V7.4H1.1A11.5 11.5 0 0 0 0 12c0 1.9.5 3.6 1.1 5.1l3.8-3.6Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.1 6.6l3.8 3A6.9 6.9 0 0 1 12 4.8Z" />
    </svg>
  );
}

function MicrosoftGlyph() {
  return (
    <svg viewBox="0 0 21 21" className="h-4 w-4" aria-hidden>
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}
