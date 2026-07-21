"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserState } from "@/components/UserStateProvider";

const links = [
  { href: "/", label: "Today" },
  { href: "/decks", label: "Decks" },
  { href: "/stats", label: "Stats" },
];

export function AppHeader() {
  const pathname = usePathname();
  const { state, ready } = useUserState();

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elevated)",
      }}
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="min-w-0">
          <div className="text-base font-semibold tracking-tight">
            Lumen Words
          </div>
          <div className="text-[10px] uppercase tracking-[0.16em] lw-subtle">
            English in English
          </div>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-2.5 py-1.5 ${
                  active ? "font-medium" : "lw-muted hover:opacity-90"
                }`}
                style={
                  active
                    ? {
                        background: "var(--accent-soft)",
                        color: "var(--accent)",
                      }
                    : undefined
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="text-right text-xs lw-muted min-w-[3.5rem]">
          {ready && state.streak > 0 ? (
            <span title="Study streak">🔥 {state.streak}</span>
          ) : (
            <Link href="/login" className="hover:opacity-80">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
