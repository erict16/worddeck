import type { CardProgress, ProgressMap } from "./types";

function pickCard(a: CardProgress, b: CardProgress): CardProgress {
  if (b.updatedAt !== a.updatedAt) {
    return b.updatedAt > a.updatedAt ? b : a;
  }
  return b.box >= a.box ? b : a;
}

/** Merge two progress maps (cloud vs local). */
export function mergeProgress(a: ProgressMap, b: ProgressMap): ProgressMap {
  const out: ProgressMap = { ...a };
  for (const [id, pb] of Object.entries(b)) {
    const pa = out[id];
    if (!pa) {
      out[id] = pb;
      continue;
    }
    out[id] = pickCard(pa, pb);
  }
  return out;
}
