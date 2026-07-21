# Lumen Words (repo: worddeck)

Learn English vocabulary **in English** — calm flashcards, UK/US audio, short reviews.

Live target: **Vercel** + **Firebase** (Auth + Firestore). Works locally as a guest with no keys.

## Product

- Brand: **Lumen Words**
- First deck: **Core B2** (~277 lemmas)
- Today review (flip → Again / Got it)
- Daily new-word cap (default 10)
- Streak check-in
- Themes with soft backgrounds (Midnight / Paper / Mist / Grove)
- Google + email auth when Firebase env is set
- Soft `/mobile` interest vote

Design: `docs/superpowers/specs/2026-07-21-lumen-words-design.md`

## Dev

```bash
npm install
cp .env.example .env.local   # optional until you have Firebase
npm run dev
# http://localhost:3000
```

```bash
npm test
npm run build
```

## Firebase (when you have keys)

1. Create project (e.g. `lumen-words`)
2. Enable **Google** + **Email/Password**
3. Create Firestore (production mode → rules below)
4. Add web app → copy config into `.env.local` and Vercel env
5. Authorized domains: `localhost`, your `*.vercel.app`

### Example Firestore rules (start tight)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /mobileVotes/{id} {
      allow create: if true;
      allow read: if false;
    }
  }
}
```

## Vercel

- Import `erict16/worddeck`
- Framework: Next.js
- Env: all `NEXT_PUBLIC_FIREBASE_*` (+ optional `NEXT_PUBLIC_SITE_URL`)

## Scripts

| Command | |
|--------|--|
| `npm run dev` | Dev server |
| `npm test` | Vitest (SRS, streak, merge) |
| `npm run build` | Production build |
