/**
 * Deterministic pseudo-random helpers.
 *
 * Demo data must be stable: the same seed always produces the same
 * series, so charts never "jump" between renders or between server
 * and client (which would also cause hydration mismatches).
 */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function seedFromString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Stable series generator used by demo trend charts. */
export function stableSeries(
  seed: string,
  length: number,
  opts: { min: number; max: number; drift?: number } = { min: 0, max: 100 },
): number[] {
  const rand = seededRandom(seedFromString(seed));
  const { min, max, drift = 0 } = opts;
  const out: number[] = [];
  let value = min + (max - min) * rand();
  for (let i = 0; i < length; i += 1) {
    value += (rand() - 0.5) * (max - min) * 0.18 + drift;
    value = Math.min(max, Math.max(min, value));
    out.push(Math.round(value * 10) / 10);
  }
  return out;
}
