"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  UNKNOWN_CAPABILITY,
  fetchCapability,
  getMode,
  onModeChange,
  setMode as persistMode,
} from "@/services/mode";
import type { ModeCapability, NexusMode } from "@/services/mode";

interface ModeContextValue {
  mode: NexusMode;
  capability: ModeCapability;
  checking: boolean;
  /** Returns false and leaves the mode unchanged when LIVE is not possible. */
  switchTo: (mode: NexusMode) => boolean;
  refresh: () => void;
}

const ModeContext = createContext<ModeContextValue | null>(null);

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<NexusMode>("demo");
  const [capability, setCapability] = useState<ModeCapability>(UNKNOWN_CAPABILITY);
  const [checking, setChecking] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => setModeState(getMode()), []);
  useEffect(() => onModeChange(setModeState), []);

  useEffect(() => {
    let active = true;
    setChecking(true);
    fetchCapability()
      .then((next) => {
        if (!active) return;
        setCapability(next);
        // If the backend can no longer do live work, fall back rather than
        // leaving the user in a mode that silently fails.
        if (!next.liveAvailable && getMode() === "live") persistMode("demo");
      })
      .catch(() => {
        if (!active) return;
        setCapability({
          ...UNKNOWN_CAPABILITY,
          crawler: { ready: false, message: "The Nexus backend could not be reached." },
          ai: { ...UNKNOWN_CAPABILITY.ai, message: "The Nexus backend could not be reached." },
        });
        if (getMode() === "live") persistMode("demo");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [nonce]);

  const switchTo = useCallback(
    (next: NexusMode) => {
      if (next === "live" && !capability.liveAvailable) return false;
      persistMode(next);
      return true;
    },
    [capability.liveAvailable],
  );

  const value = useMemo(
    () => ({ mode, capability, checking, switchTo, refresh: () => setNonce((n) => n + 1) }),
    [mode, capability, checking, switchTo],
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeContextValue {
  const context = useContext(ModeContext);
  if (!context) throw new Error("useMode must be used inside ModeProvider");
  return context;
}
