# Lumen Words — V1 Product Design

**Date:** 2026-07-21  
**Codename / repo:** `worddeck` (GitHub `erict16/worddeck`)  
**Public name:** **Lumen Words**  
**Stack:** Next.js (Vercel) + Firebase Auth + Firestore  
**Status:** Approved by Eric (WeChat 2026-07-21), with post-approval deltas below.

---

## 1. Positioning

| | |
|--|--|
| **One-liner** | Learn English vocabulary *in English* — calm flashcards, real audio. |
| **Audience** | International learners who want a **pure-English** environment (not China-only; **no Chinese UI/gloss in V1**). |
| **Not** | An IELTS-only cram app. First deck content may come from an IELTS-mid list Eric used before. |
| **Reference app** | **不背单词 (BuBei)**: warm visuals, pleasant motion — **keep the delight**. **Drop** their long multi-step review grind. Our review stays **short**: flip → Again / Got it. |
| **Business** | No payments in V1. Pricing undecided. Soft **mobile interest** page to gauge demand later. |
| **Relation to TypeBooks** | Independent product and Firebase project. Optional footer link only. |

### First deck

- **Id:** `core-b2`  
- **Title:** **Core B2**  
- **Source:** migrate/curate from current `src/data/words.json` (~277 lemmas).  
- Internal note only: formerly “IELTS mid”; do not brand the app as IELTS-first.

---

## 2. Success criteria (Eric)

V1 is successful when:

1. **You can actually finish learning words** — clear progress toward “known,” not endless endless review theater.  
2. **Check-in / streak** — daily habit signal that feels real (study today → streak continues).  
3. **The app truly supports memorization** — SRS + forced recall (flip before grade), not only browsing a list.  
4. **UI is not stiff** — light motion (card flip, button press, progress, theme), soft illustrated/photo backgrounds per theme (not color-only skins).  
5. **Firebase + Vercel wired** — Auth + progress sync on free/low tier; keys supplied by Eric when at desktop.  
6. **Tests** cover SRS, progress merge, and critical UI flows; code cleaned after feature land.

---

## 3. Core loops

### 3.1 Today (primary)

1. Open app → **Today**.  
2. Queue = cards with `due <= now` (and never-seen handled via Learn New, not dumped all at once).  
3. Show word (+ IPA for default accent).  
4. User **must flip** to see EN gloss + examples.  
5. **Again** or **Got it** only enabled after flip.  
6. Advance; when queue empty → **Done for now** celebration + check-in marked.

### 3.2 Learn new (secondary)

- Button on Today or deck: **Learn new**.  
- Default **10 new/day** (settings: 5 / 10 / 20).  
- “New” = no progress row or `seen === 0`.  
- Order: stable deck order (JSON order).

### 3.3 Check-in / streak

- On first successful grade (or session complete) each local calendar day (user tz or UTC—**use local browser timezone**): set `lastStudyDate`, increment `streak` if yesterday, else reset to 1.  
- Show streak on Today header and Stats.  
- No guilt spam; missed day simply resets streak.

---

## 4. Grading & SRS

- **Buttons:** Again / Got it only (no Hard).  
- **Gate:** reveal required before grade.  
- **Boxes:** 0–5.  
- **Intervals (days):** `[0, 1, 2, 4, 7, 15]` for box after grade (same spirit as current MVP).  
  - Again → `box = 0`, due = soon (today + 0 days / a few minutes optional—**V1: due = now + 10 minutes** so it reappears same session lightly, or end of day; **decide: `due = Date.now()`** so it stays in queue until Got it later—simpler: Again sets `due = now` and box 0, card goes to end of today’s queue).  
  - Got it → `box = min(5, box+1)`, `due = now + days[box]*86400000`.  
- **Known:** `box >= 4` (or 5) for stats “mastered” count — **use `box >= 4`**.

---

## 5. Auth & sync (cost-aware)

| State | Behavior |
|-------|----------|
| Guest | Full app; `localStorage` only. $0 Firebase. |
| Google or Email/Password | Firebase Auth. |
| Logged-in progress | Single Firestore doc `users/{uid}` with `progress` map, `settings`, `streak`, `lastStudyDate`, `updatedAt`. **Not** one doc per word. |
| Writes | Local-first; **debounced** upload (e.g. 10 grades or 30s + `beforeunload`/`visibilitychange` flush). |
| Conflict | Client merge by word: higher `updatedAt` wins; tie → higher `box`. |
| First login | If both local and cloud non-empty → modal: **Upload device** / **Use cloud**. |

Env (web):

```text
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Static property access only (TypeBooks lesson — no `process.env[name]`).

---

## 6. Information architecture

| Route | Purpose |
|-------|---------|
| `/` | Today — primary loop |
| `/decks` | Deck list (V1: Core B2 only) |
| `/decks/[deckId]` | Deck hub + learn new entry |
| `/login` `/register` | Auth |
| `/settings` | New/day, default accent, theme, account, sign out |
| `/stats` | Streak, today count, started, known |
| `/mobile` | Fun, low-pressure mobile interest / vote (footer or settings link — **not** home hero) |

---

## 7. Audio & accent

- Default accent: **US**; user can switch **UK**; persist preference.  
- Short helper copy:  
  - **US** — common in general English, US media, TOEFL-oriented materials.  
  - **UK** — British English; often heard in IELTS listening.  
- Play remote mp3 when URL present; else `speechSynthesis` fallback.

---

## 8. Themes & motion (anti-stiff)

### Themes (TypeBooks-like count, richer than flat color)

At least **4** themes, each with:

- CSS variables (bg, card, text, accent, border).  
- **Soft full-bleed background**: subtle gradient **plus** a **very low-opacity** decorative image or CSS mesh (local assets under `public/themes/…`, optimized WebP/SVG). Must remain readable; cards keep solid/translucent surface.  
- Suggested ids: `midnight`, `paper`, `mist`, `grove` (names TBD in UI as Midnight / Paper / Mist / Grove).

Boot script sets `data-theme` before paint (avoid flash), same idea as TypeBooks.

### Motion (keep light)

- Card flip: CSS 3D or crossfade ~200–300ms.  
- Grade buttons: brief scale/opacity.  
- Today complete: soft confetti or check animation (reuse spirit of TypeBooks SoftConfetti — keep dependency-free if possible).  
- Respect `prefers-reduced-motion: reduce`.

**Not** BuBei’s long multi-screen review wizard.

---

## 9. Mobile interest (`/mobile`)

- Playful layout (not a boring form).  
- Vote: iOS / Android / Either / Web is enough.  
- Optional one-line “why”.  
- Store in Firestore `mobileVotes` (auto id) or under user if logged in.  
- Guest: allow vote with simple rate limit (local flag + rules).  
- Copy: interest check only — **no ship date promise**.

---

## 10. Data model (client)

```ts
// Word (static JSON)
type Word = {
  id: string;
  word: string;
  ipa_uk: string;
  ipa_us: string;
  defs: { pos: string; gloss: string }[];
  examples: string[];
  audio_uk: string;
  audio_us: string;
  cefr: string;
  deckId: string; // "core-b2"
};

type CardProgress = {
  box: number;
  due: number;
  seen: number;
  updatedAt: number;
};

type UserSettings = {
  theme: string;
  accent: "us" | "uk";
  newPerDay: 5 | 10 | 20;
};

type UserState = {
  progress: Record<string, CardProgress>; // key wordId
  settings: UserSettings;
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD local
  newLearnedOn: string; // YYYY-MM-DD
  newLearnedCount: number;
  updatedAt: number;
};
```

Deck catalog: `src/data/decks.json` + words filtered by `deckId`.

---

## 11. Tech constraints

- Next.js App Router; **remove** `output: "export"` / GitHub Pages `basePath` for Vercel.  
- Firebase client SDK only in V1 (no Cloud Functions required).  
- Vitest for pure SRS/merge/streak; Playwright smoke optional if time.  
- English-only UI strings.  
- Eric provides Firebase + Vercel keys later; app must run in **local demo mode** without Firebase (like TypeBooks mock path).

---

## 12. Explicit non-goals (V1)

- Chinese gloss or CN UI  
- Spelling tests, cloze drills  
- Custom decks / Anki import  
- Payments  
- Native apps  
- Shared login with TypeBooks  
- Heavy social / leaderboards  

---

## 13. Implementation phases (summary)

1. Rebrand shell + routing + theme backgrounds + motion primitives.  
2. Extract SRS/progress/streak modules + tests.  
3. Today / Learn new / deck pages.  
4. Auth UI + Firebase wiring + sync.  
5. Stats + mobile interest.  
6. Vercel config, env example, README.  
7. Polish motion, code cleanup, full test pass.

---

## 14. Open items for Eric (ops, not design blockers)

- Create Firebase project + enable Google & Email.  
- Create Vercel project → root or `apps` if monorepo (V1: **repo root** is fine).  
- Paste `NEXT_PUBLIC_FIREBASE_*` into Vercel + `.env.local`.  
- Optional custom domain later.

---

## Approval

- Core design grilled and approved 2026-07-21.  
- Deltas incorporated: success = finish + check-in + real memorization; UI motion + theme **images**; BuBei reference (delight without long review); international EN-only; default **US** accent; mobile interest page; keys tomorrow.
