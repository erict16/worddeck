"use client";

import Link from "next/link";
import { decks } from "@/lib/decks";
import { wordsForDeck } from "@/lib/words";
import { useUserState } from "@/components/UserStateProvider";
import { isKnown } from "@/lib/srs";

export default function DecksPage() {
  const { state, ready } = useUserState();

  return (
    <div className="mx-auto max-w-lg px-4 py-6 lw-fade-up">
      <h1 className="text-lg font-semibold tracking-tight">Decks</h1>
      <p className="mt-1 text-sm lw-muted">
        Pure-English vocabulary decks. More decks later.
      </p>
      <ul className="mt-5 space-y-3">
        {decks.map((d) => {
          const words = wordsForDeck(d.id);
          const known = ready
            ? words.filter((w) => isKnown(state.progress[w.id])).length
            : 0;
          const started = ready
            ? words.filter((w) => (state.progress[w.id]?.seen ?? 0) > 0).length
            : 0;
          return (
            <li key={d.id}>
              <Link
                href={`/decks/${d.id}`}
                className="lw-card lw-btn block rounded-2xl border p-4"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{d.title}</div>
                    <p className="mt-1 text-sm lw-muted leading-relaxed">
                      {d.description}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider lw-subtle shrink-0">
                    {d.cefr}
                  </span>
                </div>
                <p className="mt-3 text-xs lw-subtle">
                  {words.length} words
                  {ready ? ` · ${started} started · ${known} known` : null}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
