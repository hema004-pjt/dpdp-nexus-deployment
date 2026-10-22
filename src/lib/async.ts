/**
 * Simulated network latency for the Stage 1 demo adapters.
 * Stage 2 removes these calls when real fetches replace them.
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Demo adapters resolve after a short, realistic pause. */
export async function demoResolve<T>(value: T, ms = 220): Promise<T> {
  await delay(ms);
  return value;
}
