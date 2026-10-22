"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { oauthAvailability } from "@/services/authService";

/** Provider sign-in is presented but never falsely claimed to work. */
export function ProviderButtons() {
  const [message, setMessage] = useState<string | null>(null);
  const availability = oauthAvailability();

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          variant="outline"
          fullWidth
          onClick={() => setMessage(availability.message)}
          iconLeft={<GoogleGlyph />}
        >
          Continue with Google
        </Button>
        <Button
          variant="outline"
          fullWidth
          onClick={() => setMessage(availability.message)}
          iconLeft={<MicrosoftGlyph />}
        >
          Continue with Microsoft
        </Button>
      </div>
      {message ? (
        <Notice tone="info" title="Not connected yet">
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
      <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5Z" />
      <path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4l3.8-3Z" />
      <path fill="#EA4335" d="M12 5.4c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3c.9-2.7 3.4-4.4 6.4-4.4Z" />
    </svg>
  );
}

function MicrosoftGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}
