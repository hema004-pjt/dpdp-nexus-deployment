"use client";

import type { ReactNode } from "react";
import { ModeProvider } from "@/components/mode/ModeProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/ui/Feedback";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ModeProvider>
        <ToastProvider>{children}</ToastProvider>
      </ModeProvider>
    </ThemeProvider>
  );
}
