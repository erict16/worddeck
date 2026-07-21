"use client";

import { useUserState } from "@/components/UserStateProvider";
import { useTheme, THEMES, THEME_META } from "@/components/ThemeProvider";
import type { Accent, ThemeId } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSession, signOut, subscribeAuth, type AuthUser } from "@/lib/auth";

export default function SettingsPage() {
  const { state, ready, patchSettings } = useUserState();
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getSession());
    return subscribeAuth(setUser);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (state.settings.theme && state.settings.theme !== theme) {
      setTheme(state.settings.theme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!ready) {
    return (
      <div className="grid min-h-[40vh] place-items-center lw-muted">Loading…</div>
    );
  }

  const setAccent = (accent: Accent) => {
    patchSettings({ accent });
  };

  const setNew = (n: 5 | 10 | 20) => patchSettings({ newPerDay: n });

  const onTheme = (t: ThemeId) => {
    setTheme(t);
    patchSettings({ theme: t });
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6 lw-fade-up space-y-8">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
        <p className="text-sm lw-muted">Make Lumen feel like yours.</p>
      </div>

      <section>
        <h2 className="text-sm font-medium mb-2">Theme</h2>
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTheme(t)}
              className="lw-btn rounded-xl border px-3 py-3 text-left text-sm"
              style={{
                borderColor:
                  theme === t ? "var(--accent)" : "var(--border)",
                background:
                  theme === t ? "var(--accent-soft)" : "var(--card)",
              }}
            >
              <div className="font-medium">{THEME_META[t].label}</div>
              <div className="text-[11px] lw-subtle">Soft background</div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium mb-2">Default accent</h2>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["us", "US — general English, TOEFL-style, much media"],
              ["uk", "UK — British English, often IELTS listening"],
            ] as const
          ).map(([id, blurb]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAccent(id)}
              className="lw-btn rounded-xl border px-3 py-3 text-left text-sm"
              style={{
                borderColor:
                  state.settings.accent === id
                    ? "var(--accent)"
                    : "var(--border)",
                background:
                  state.settings.accent === id
                    ? "var(--accent-soft)"
                    : "var(--card)",
              }}
            >
              <div className="font-medium">{id.toUpperCase()}</div>
              <div className="text-[11px] lw-subtle leading-snug">{blurb}</div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium mb-2">New words per day</h2>
        <div className="flex gap-2">
          {([5, 10, 20] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNew(n)}
              className="lw-btn flex-1 rounded-xl border py-2 text-sm font-medium"
              style={{
                borderColor:
                  state.settings.newPerDay === n
                    ? "var(--accent)"
                    : "var(--border)",
                background:
                  state.settings.newPerDay === n
                    ? "var(--accent-soft)"
                    : "var(--card)",
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium mb-2">Account</h2>
        {user ? (
          <div className="lw-card rounded-xl border p-4 text-sm" style={{ borderColor: "var(--border)" }}>
            <div className="font-medium">{user.displayName || user.email}</div>
            <div className="text-xs lw-subtle mt-1">{user.email}</div>
            <button
              type="button"
              className="mt-3 text-sm"
              style={{ color: "var(--accent)" }}
              onClick={() => void signOut()}
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link
              href="/login"
              className="lw-btn rounded-xl px-4 py-2 text-sm font-medium text-white"
              style={{ background: "var(--accent)" }}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="lw-btn rounded-xl border px-4 py-2 text-sm"
              style={{ borderColor: "var(--border)" }}
            >
              Create account
            </Link>
          </div>
        )}
        <p className="mt-2 text-[11px] lw-subtle">
          Guest progress stays on this device. Sign in to sync when Firebase is
          configured.
        </p>
      </section>

      <p className="text-center text-xs">
        <Link href="/mobile" className="lw-muted hover:opacity-80">
          Want a mobile app? Tell us →
        </Link>
      </p>
    </div>
  );
}
