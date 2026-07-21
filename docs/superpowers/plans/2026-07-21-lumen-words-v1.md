# Lumen Words V1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Lumen Words V1 — pure-English flashcards with Today review, streak check-in, soft themes+motion, Firebase Auth/sync, Vercel-ready; works offline/local without keys.

**Architecture:** Next.js App Router client-heavy UI; pure TS modules for SRS/streak/merge; localStorage-first state; optional Firebase Auth + single Firestore user doc with debounced sync; static word JSON + decks catalog.

**Tech Stack:** Next 16, React 19, Tailwind 4, Firebase JS SDK, Vitest, TypeScript.

## Global Constraints

- Public name **Lumen Words**; first deck **Core B2** (`core-b2`).
- UI and glosses **English only** (no Chinese).
- Default accent **US**; UK optional with helper copy.
- Grade only after flip; Again / Got it only.
- Guest full local; Firebase optional until env set.
- Firestore: **one user doc**, not per-card docs; debounced writes.
- Themes: ≥4 with **soft background imagery**, not color-only.
- Review UX short (anti-BuBei-grind); motion with `prefers-reduced-motion`.
- Static env access: `process.env.NEXT_PUBLIC_FIREBASE_*` only.
- Repo path: `C:\Users\TYM\repo\worddeck`.
- Tests: Vitest for pure logic; keep commits focused.

## File map (target)

```
src/
  app/
    layout.tsx          # fonts, theme boot, shell
    globals.css         # tokens + themes + motion
    page.tsx            # Today
    decks/page.tsx
    decks/[deckId]/page.tsx
    login/page.tsx
    register/page.tsx
    settings/page.tsx
    stats/page.tsx
    mobile/page.tsx
  components/
    AppHeader.tsx
    FlashCard.tsx
    GradeButtons.tsx
    ThemeProvider.tsx
    AuthForm.tsx
    SoftComplete.tsx
  lib/
    types.ts
    srs.ts
    streak.ts
    progress.ts
    merge.ts
    storage.ts
    decks.ts
    words.ts
    firebase.ts
    auth.ts
    sync.ts
    settings.ts
  data/
    decks.json
    words.json          # add deckId: core-b2
  public/themes/        # soft bg assets
```

---

### Task 1: Tooling + Vitest + strip GH Pages export

**Files:**
- Modify: `package.json`, `next.config.ts`, `.gitignore`, `.env.example`
- Create: `vitest.config.ts`, `src/lib/srs.ts`, `src/lib/srs.test.ts`, `src/lib/types.ts`

- [ ] **Step 1: Add vitest + firebase deps and test script**

```bash
cd /c/Users/TYM/repo/worddeck
npm install firebase
npm install -D vitest
```

`package.json` scripts add: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 2: next.config — Vercel, no export/basePath**

```ts
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
};
export default nextConfig;
```

- [ ] **Step 3: types + srs pure module**

```ts
// src/lib/types.ts
export type Accent = "us" | "uk";
export type CardProgress = {
  box: number;
  due: number;
  seen: number;
  updatedAt: number;
};
export type ProgressMap = Record<string, CardProgress>;
```

```ts
// src/lib/srs.ts
import type { CardProgress } from "./types";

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

export function isDue(p: CardProgress | undefined, now = Date.now()): boolean {
  if (!p) return false; // new cards come from learn-new, not auto-due
  return p.due <= now;
}

export function isKnown(p: CardProgress | undefined): boolean {
  return (p?.box ?? 0) >= 4;
}
```

- [ ] **Step 4: failing then passing tests**

```ts
// src/lib/srs.test.ts
import { describe, expect, it } from "vitest";
import { gradeCard, isDue, isKnown } from "./srs";

describe("gradeCard", () => {
  it("Again resets box and due now", () => {
    const now = 1_000_000;
    const g = gradeCard({ box: 3, due: now + 99, seen: 2, updatedAt: 1 }, false, now);
    expect(g.box).toBe(0);
    expect(g.due).toBe(now);
    expect(g.seen).toBe(3);
  });
  it("Got it increments box and schedules", () => {
    const now = 1_000_000;
    const g = gradeCard(undefined, true, now);
    expect(g.box).toBe(1);
    expect(g.due).toBe(now + 1 * 86_400_000);
  });
  it("isKnown at box>=4", () => {
    expect(isKnown({ box: 4, due: 0, seen: 1, updatedAt: 1 })).toBe(true);
    expect(isKnown({ box: 3, due: 0, seen: 1, updatedAt: 1 })).toBe(false);
  });
});
```

Run: `npm test` → PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json next.config.ts vitest.config.ts src/lib .env.example
git commit -m "chore: vitest, srs core, drop GH Pages export for Vercel"
```

---

### Task 2: Streak + merge + storage

**Files:**
- Create: `src/lib/streak.ts`, `src/lib/streak.test.ts`, `src/lib/merge.ts`, `src/lib/merge.test.ts`, `src/lib/storage.ts`

- [ ] **Step 1: streak helpers**

```ts
// src/lib/streak.ts
export function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function applyStudyDay(
  streak: number,
  lastStudyDate: string | null,
  today = localDateKey(),
): { streak: number; lastStudyDate: string } {
  if (lastStudyDate === today) return { streak, lastStudyDate: today };
  if (!lastStudyDate) return { streak: 1, lastStudyDate: today };
  const prev = new Date(lastStudyDate + "T12:00:00");
  const cur = new Date(today + "T12:00:00");
  const diff = Math.round((cur.getTime() - prev.getTime()) / 86_400_000);
  if (diff === 1) return { streak: streak + 1, lastStudyDate: today };
  return { streak: 1, lastStudyDate: today };
}
```

- [ ] **Step 2: merge progress maps**

```ts
// src/lib/merge.ts
import type { CardProgress, ProgressMap } from "./types";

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

function pickCard(a: CardProgress, b: CardProgress): CardProgress {
  if (b.updatedAt !== a.updatedAt) return b.updatedAt > a.updatedAt ? b : a;
  return b.box >= a.box ? b : a;
}
```

- [ ] **Step 3: tests + storage KEY `lumen:state:v1`**

- [ ] **Step 4: Commit** `feat: streak, merge, storage keys`

---

### Task 3: Data — decks + deckId on words

**Files:**
- Create: `src/data/decks.json`
- Modify: `src/data/words.json` (script add `"deckId":"core-b2"`)
- Create: `src/lib/decks.ts`, `src/lib/words.ts`

```json
// decks.json
[{ "id": "core-b2", "title": "Core B2", "description": "Essential mid-level vocabulary for general English.", "cefr": "B2" }]
```

Script one-liner to patch words.json deckId.

- [ ] **Commit** `feat: Core B2 deck catalog`

---

### Task 4: Theme system + soft backgrounds

**Files:**
- Create: `src/components/ThemeProvider.tsx`, `public/themes/*` (CSS gradients + optional SVG noise/mesh as files)
- Modify: `src/app/globals.css`, `src/app/layout.tsx`

Themes: `midnight` | `paper` | `mist` | `grove`  
Each: `--bg`, `--card`, `--fg`, `--muted`, `--accent`, `--border`, `background-image` layered.

Boot snippet in layout like TypeBooks.

- [ ] **Commit** `feat: multi-theme with soft backgrounds`

---

### Task 5: Shell UI — header, FlashCard motion, GradeButtons

**Files:**
- Create components; wire reduced-motion.

FlashCard: flip animation; GradeButtons disabled until `flipped`.

- [ ] **Commit** `feat: flashcard UI with flip gate`

---

### Task 6: Today page + learn-new cap + check-in

**Files:**
- Rewrite `src/app/page.tsx` as Today
- Use progress store hook `src/lib/useUserState.ts`

Logic:
- due queue from progress  
- empty → complete state + SoftComplete  
- Learn new respects newPerDay  

- [ ] **Commit** `feat: Today review loop and daily new cap`

---

### Task 7: Decks, settings, stats routes

**Files:** pages as in file map.

Settings: accent, newPerDay, theme, account placeholders.

- [ ] **Commit** `feat: decks settings stats pages`

---

### Task 8: Firebase + auth + sync

**Files:**
- `src/lib/firebase.ts`, `auth.ts`, `sync.ts`
- `login/page.tsx`, `register/page.tsx`, `components/AuthForm.tsx`

Pattern from TypeBooks: `isFirebaseConfigured()`, static env, Google popup + email, local mock if no env.

Sync: subscribe auth → pull doc → merge → debounce save.

- [ ] **Unit test** merge already done; optional auth mock test.

- [ ] **Commit** `feat: firebase auth and debounced progress sync`

---

### Task 9: Mobile interest page

**Files:** `src/app/mobile/page.tsx`  
Firestore `mobileVotes` when configured; else localStorage ack.

- [ ] **Commit** `feat: mobile interest vote page`

---

### Task 10: README, env example, polish, full test, cleanup

- Rebrand README Lumen Words  
- Remove dead GH pages artifacts if any  
- `npm test` + `npm run build`  
- Code cleanup pass (split god files, dead code)

- [ ] **Commit** `docs: Lumen Words V1 readme and release polish`

---

## Spec coverage checklist

| Spec item | Task |
|-----------|------|
| Lumen Words / Core B2 | 3, 5–7 |
| Today + flip gate + Again/Got it | 1, 5, 6 |
| New 10/day | 6, 7 |
| Streak check-in | 2, 6 |
| Themes + bg images | 4 |
| Motion | 5, 6 |
| Guest local + Firebase | 2, 8 |
| Merge/debounce | 2, 8 |
| US default accent | 7, 5 |
| Stats | 7 |
| Mobile interest | 9 |
| Vercel no export | 1 |
| Tests | 1, 2, 10 |
| No Chinese / no pay | global |

## Execution note

Eric supplies Firebase/Vercel keys later — Task 8 must degrade gracefully without env.
