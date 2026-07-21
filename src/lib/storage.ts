import type { UserState } from "./types";
import { defaultUserState } from "./types";

export const STATE_KEY = "lumen:state:v1";
/** Legacy WordDeck progress — one-time migrate if present. */
const LEGACY_PROGRESS_KEY = "worddeck:progress:v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadState(): UserState {
  if (typeof window === "undefined") return defaultUserState();
  const raw = localStorage.getItem(STATE_KEY);
  if (raw) {
    const s = safeParse(raw, defaultUserState());
    return {
      ...defaultUserState(),
      ...s,
      settings: { ...defaultUserState().settings, ...s.settings },
      progress: s.progress ?? {},
    };
  }
  // migrate legacy boxes
  const legacy = safeParse<
    Record<string, { box?: number; due?: number; seen?: number }>
  >(localStorage.getItem(LEGACY_PROGRESS_KEY), {});
  const ids = Object.keys(legacy);
  if (!ids.length) return defaultUserState();
  const now = Date.now();
  const progress: UserState["progress"] = {};
  for (const id of ids) {
    const r = legacy[id];
    progress[id] = {
      box: r.box ?? 0,
      due: r.due ?? now,
      seen: r.seen ?? 1,
      updatedAt: now,
    };
  }
  const state: UserState = {
    ...defaultUserState(),
    progress,
    updatedAt: now,
  };
  saveState(state);
  return state;
}

export function saveState(state: UserState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("lumen:state"));
}
