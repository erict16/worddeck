"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getDeck } from "@/lib/decks";
import { wordsForDeck } from "@/lib/words";
import { useUserState } from "@/components/UserStateProvider";
import { isKnown, isDue } from "@/lib/srs";
import { localDateKey } from "@/lib/streak";

export default function DeckDetailPage() {
  const params = useParams();
  const deckId = String(params.deckId || "");
  const deck = getDeck(deckId);
  const { state, ready, registerNew } = useUserState();

  if (!deck) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center lw-muted">
        Deck not found.{" "}
        <Link href="/decks" className="underline">
          Back
        </Link>
      </div>
    );
  }

  const words = wordsForDeck(deck.id);
  const due = ready
    ? words.filter((w) => isDue(state.progress[w.id])).length
    : 0;
  const known = ready
    ? words.filter((w) => isKnown(state.progress[w.id])).length
    : 0;
  const today = localDateKey();
  const newLeft = ready
    ? state.settings.newPerDay -
      (state.newLearnedOn === today ? state.newLearnedCount : 0)
    : 0;

  const learn = () => {
    const candidates = words.filter((w) => !state.progress[w.id]);
    let n = 0;
    for (const w of candidates) {
      if (n >= Math.min(newLeft, 10)) break;
      if (registerNew(w.id)) n += 1;
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6 lw-fade-up">
      <Link href="/decks" className="text-sm lw-muted hover:opacity-80">
        ← Decks
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{deck.title}</h1>
      <p className="mt-2 text-sm lw-muted leading-relaxed">{deck.description}</p>
      <p className="mt-3 text-xs lw-subtle">
        {words.length} words · {due} due · {known} known
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <Link
          href="/"
          className="lw-btn rounded-xl py-3 text-center text-sm font-semibold text-white"
          style={{ background: "var(--accent)" }}
        >
          Review due on Today
        </Link>
        {newLeft > 0 ? (
          <button
            type="button"
            onClick={learn}
            className="lw-btn rounded-xl border py-3 text-sm font-medium"
            style={{ borderColor: "var(--border)" }}
          >
            Learn up to {Math.min(newLeft, 10)} new
          </button>
        ) : (
          <p className="text-center text-xs lw-subtle">Daily new-word cap reached</p>
        )}
      </div>
    </div>
  );
}
