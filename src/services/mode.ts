/**
 * DEMO vs LIVE.
 *
 * The rule this file exists to enforce: a demo result must never be presented
 * as a live assessment. Every service routes through `route()`, which picks an
 * implementation based on the resolved mode, and every payload that reaches a
 * component carries the mode it came from.
 */
import { apiGet } from "@/services/http";

export type NexusMode = "demo" | "live";

const STORAGE_KEY = "dpdp-nexus-mode";

export interface ModeCapability {
  liveAvailable: boolean;
  crawler: { ready: boolean; message: string };
  ai: { provider: string; ready: boolean; message: string; note: string };
  demoAvailable: boolean;
  note: string;
}

export const UNKNOWN_CAPABILITY: ModeCapability = {
  liveAvailable: false,
  crawler: { ready: false, message: "Backend has not been contacted yet." },
  ai: {
    provider: "unknown",
    ready: false,
    message: "Backend has not been contacted yet.",
    note: "",
  },
  demoAvailable: true,
  note: "Demonstration data. Not a live assessment.",
};

let currentMode: NexusMode = "live";
const listeners = new Set<(mode: NexusMode) => void>();

export function getMode(): NexusMode {
  if (typeof window === "undefined") return currentMode;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "live" || stored === "demo") currentMode = stored;
  else currentMode = "live"; // Production default: always connect to backend
  return currentMode;
}

export function setMode(mode: NexusMode): void {
  currentMode = mode;
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, mode);
  listeners.forEach((listener) => listener(mode));
}

export function onModeChange(listener: (mode: NexusMode) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const isLive = () => getMode() === "live";

/**
 * Route only services explicitly backed by a working live endpoint.
 * Unsupported workspace areas pass liveSupported=false and intentionally
 * remain on the demo adapter instead of calling endpoints the backend lacks.
 * Their screens must retain the demo provenance label.
 */
export function route<T>(
  demo: () => Promise<T>,
  live: () => Promise<T>,
  liveSupported = false,
): Promise<T> {
  return isLive() && liveSupported ? live() : demo();
}

/** Ask the backend what is actually possible right now. */
export async function fetchCapability(): Promise<ModeCapability> {
  const payload = await apiGet<{
    live_available: boolean;
    crawler: { ready: boolean; message: string };
    ai: { provider: string; ready: boolean; message: string; note: string };
    demo_available: boolean;
    note: string;
  }>("/mode");

  return {
    liveAvailable: payload.live_available,
    crawler: payload.crawler,
    ai: payload.ai,
    demoAvailable: payload.demo_available,
    note: payload.note,
  };
}

/** Stamp every payload with its provenance. */
export interface Sourced<T> {
  data: T;
  mode: NexusMode;
  generatedAt: string;
}

export function stamp<T>(data: T): Sourced<T> {
  return { data, mode: getMode(), generatedAt: new Date().toISOString() };
}
