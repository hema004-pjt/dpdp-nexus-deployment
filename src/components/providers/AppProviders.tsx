"use client";

import { useEffect, type ReactNode } from "react";
import { ModeProvider } from "@/components/mode/ModeProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/ui/Feedback";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silently handle sw failure in dev
      });
    }
  }, []);

  return (
    <ThemeProvider>
      <ModeProvider>
        <ToastProvider>{children}</ToastProvider>
      </ModeProvider>
    </ThemeProvider>
  );
}
