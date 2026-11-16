/**
 * HTTP transport for the Nexus backend.
 *
 * Stage 1 shipped this as a placeholder. It is now the single place the
 * frontend performs network I/O: one base URL, one auth header, one error
 * shape. Services call `apiGet` / `apiPost`; no component ever calls fetch.
 */
import { API_BASE, getApiBase } from "@/config/api";

const TOKEN_KEY = "dpdp-nexus-access-token";
const REFRESH_KEY = "dpdp-nexus-refresh-token";

export type ApiErrorCode =
  | "network"
  | "unauthenticated"
  | "token_expired"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "validation_failed"
  | "blocked_target"
  | "service_unavailable"
  | "internal_error"
  | "error";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly detail?: string;
  readonly fields?: { field: string; message: string }[];

  constructor(
    message: string,
    options: {
      status?: number;
      code?: ApiErrorCode;
      detail?: string;
      fields?: { field: string; message: string }[];
    } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.code = options.code ?? "error";
    this.detail = options.detail;
    this.fields = options.fields;
  }

  /** True when retrying the same request could plausibly succeed. */
  get recoverable(): boolean {
    return ["network", "rate_limited", "service_unavailable", "internal_error"].includes(this.code);
  }

  /** Wording the UI can show directly. Never leaks a stack or a driver error. */
  get userMessage(): string {
    switch (this.code) {
      case "network":
        return "The Nexus backend could not be reached. Check that it is running.";
      case "unauthenticated":
      case "token_expired":
        return "Your session has expired. Sign in again to continue.";
      case "forbidden":
        return "You do not have access to that.";
      case "rate_limited":
        return "Too many requests. Wait a moment and try again.";
      case "blocked_target":
        return this.message;
      case "service_unavailable":
        return this.message;
      default:
        return this.message || "Something went wrong.";
    }
  }
}

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(access: string, refresh?: string) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, access);
    if (refresh) window.localStorage.setItem(REFRESH_KEY, refresh);
  },
  refresh(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(REFRESH_KEY);
  },
  clear() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
  },
};

/** Listeners notified when the session dies, so the shell can redirect once. */
const sessionListeners = new Set<() => void>();

export function onSessionExpired(listener: () => void): () => void {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

function announceSessionExpired() {
  tokenStore.clear();
  sessionListeners.forEach((listener) => listener());
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Set false for sign-in and other pre-auth calls. */
  authenticated?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal, authenticated = true } = options;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (authenticated) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    const base = getApiBase();
    response = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      credentials: "omit",
    });
  } catch (cause) {
    if ((cause as Error)?.name === "AbortError") throw cause;
    throw new ApiError("The Nexus backend could not be reached.", { code: "network" });
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.ok) return payload as T;

  const payloadObject = (payload && typeof payload === "object")
    ? payload as { error?: Record<string, unknown>; detail?: unknown; message?: unknown }
    : {};
  const envelope = payloadObject.error ?? {};
  const code = (envelope.code as ApiErrorCode) ?? "error";
  const message =
    (envelope.message as string) ??
    (typeof payloadObject.detail === "string" ? payloadObject.detail : undefined) ??
    (typeof payloadObject.message === "string" ? payloadObject.message : undefined) ??
    `Request failed (${response.status}).`;

  if (response.status === 401) {
    announceSessionExpired();
    throw new ApiError(message, { status: 401, code: "unauthenticated" });
  }

  throw new ApiError(message, {
    status: response.status,
    code,
    detail: (envelope.detail as string | undefined) ?? (typeof payloadObject.detail === "string" ? payloadObject.detail : undefined),
    fields: envelope.fields as { field: string; message: string }[] | undefined,
  });
}

export const apiGet = <T>(path: string, signal?: AbortSignal) =>
  request<T>(path, { signal });

export const apiPost = <T>(path: string, body?: unknown, authenticated = true) =>
  request<T>(path, { method: "POST", body, authenticated });

export const apiPatch = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "PATCH", body });

export const apiDelete = <T>(path: string) => request<T>(path, { method: "DELETE" });

/** Kept for backward compatibility with Stage 1 call sites. */
export const apiFetch = apiGet;
