"use client";

import type { Accent, Word } from "@/lib/types";

type Props = {
  word: Word;
  flipped: boolean;
  onFlip: () => void;
  accent: Accent;
};

export function FlashCard({ word, flipped, onFlip, accent }: Props) {
  const ipa = accent === "uk" ? word.ipa_uk : word.ipa_us;

  return (
    <button
      type="button"
      onClick={onFlip}
      className="lw-pop lw-card w-full min-h-[300px] rounded-2xl border p-6 text-left shadow-lg transition hover:brightness-[1.02]"
      style={{ borderColor: "var(--border)" }}
      aria-label={flipped ? "Hide meaning" : "Show meaning"}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-widest lw-subtle">
          {word.cefr}
        </span>
        <span className="text-[10px] lw-subtle">
          tap to {flipped ? "hide" : "reveal"}
        </span>
      </div>
      <div className="text-3xl font-semibold tracking-tight">{word.word}</div>
      {ipa ? (
        <div className="mt-2 text-sm lw-muted">
          {accent.toUpperCase()} {ipa}
        </div>
      ) : null}

      {flipped ? (
        <div
          className="lw-fade-up mt-5 space-y-3 border-t pt-4"
          style={{ borderColor: "var(--border)" }}
        >
          {word.defs.map((d, i) => (
            <p key={i} className="text-sm leading-relaxed">
              {d.pos ? (
                <span className="mr-2" style={{ color: "var(--accent)" }}>
                  {d.pos}
                </span>
              ) : null}
              {d.gloss}
            </p>
          ))}
          {word.examples.map((ex, i) => (
            <p key={i} className="text-sm italic lw-muted">
              “{ex}”
            </p>
          ))}
        </div>
      ) : (
        <p className="mt-10 text-sm lw-subtle">
          Recall the meaning, then reveal.
        </p>
      )}
    </button>
  );
}
