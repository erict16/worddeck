import type { CardProgress } from "./types";

/** Days until next review after landing on this box via Got it. */
const INTERVAL_DAYS = [0, 1, 2, 4, 7, 15] as const;

export function gradeCard(
  prev: CardProgress | undefined,
  good: boolean,
  now = Date.now(),
): CardProgress {
  const seen = (prev?.seen ?? 0) + 1;
  if (!good) {
    return { box: 0, due: now, seen, updatedAt: now };
  }
  const box = Math.min(5, (prev?.box ?? 0) + 1);
  const days = INTERVAL_DAYS[box] ?? 15;
  return {
    box,
    due: now + days * 86_400_000,
    seen,
    updatedAt: now,
  };
}

/** Due for Today queue. Brand-new cards are not auto-due (use Learn new). */
export function isDue(p: CardProgress | undefined, now = Date.now()): boolean {
  if (!p) return false;
  return p.due <= now;
}

export function isKnown(p: CardProgress | undefined): boolean {
  return (p?.box ?? 0) >= 4;
}

export function hasStarted(p: CardProgress | undefined): boolean {
  return (p?.seen ?? 0) > 0;
}
