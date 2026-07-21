"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FlashCard } from "@/components/FlashCard";
import { GradeButtons } from "@/components/GradeButtons";
import { SoftComplete } from "@/components/SoftComplete";
import { useUserState } from "@/components/UserStateProvider";
import { playWordAudio } from "@/lib/audio";
import { isDue } from "@/lib/srs";
import { localDateKey } from "@/lib/streak";
import { wordsForDeck } from "@/lib/words";

const DECK = "core-b2";

export default function TodayPage() {
  const { state, ready, grade, registerNew } = useUserState();
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);

  const words = useMemo(() => wordsForDeck(DECK), []);

  const dueQueue = useMemo(() => {
    const now = Date.now();
    return words.filter((w) => isDue(state.progress[w.id], now));
  }, [words, state.progress]);

  // Keep idx in range when queue shrinks
  useEffect(() => {
    if (idx >= dueQueue.length) setIdx(0);
  }, [dueQueue.length, idx]);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
  }, []);

  if (!ready) {
    return (
      <div className="grid min-h-[50vh] place-items-center lw-muted">Loading…</div>
    );
  }

  const word = dueQueue[Math.min(idx, Math.max(0, dueQueue.length - 1))];
  const accent = state.settings.accent;

  const today = localDateKey();
  const newLeft =
    state.settings.newPerDay -
    (state.newLearnedOn === today ? state.newLearnedCount : 0);

  const onGrade = (good: boolean) => {
    if (!word || !flipped) return;
    grade(word.id, good);
    setSessionDone((n) => n + 1);
    setFlipped(false);
    // queue will recompute; advance softly
    setIdx((i) => (dueQueue.length <= 1 ? 0 : i % Math.max(1, dueQueue.length - 1)));
  };

  const learnBatch = () => {
      const candidates = words.filter((w) => !state.progress[w.id]);
      let added = 0;
      const limit = Math.min(newLeft, 10);
      for (const w of candidates) {
        if (added >= limit) break;
        if (registerNew(w.id)) added += 1;
      }
      setFlipped(false);
      setIdx(0);
      return added;
    };

  if (!word) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8 lw-fade-up">
        <SoftComplete
          title={sessionDone > 0 ? "Done for now" : "You're clear"}
          subtitle={
            sessionDone > 0
              ? `Nice — ${sessionDone} card${sessionDone === 1 ? "" : "s"} this sit. Streak ${state.streak} day${state.streak === 1 ? "" : "s"}.`
              : newLeft > 0
                ? "Nothing is due. Learn a few new words, or enjoy the break."
                : "Nothing is due. Come back tomorrow — your streak is waiting."
          }
        />
        <div className="mt-6 flex flex-col gap-2">
          {newLeft > 0 ? (
            <button
              type="button"
              onClick={() => learnBatch()}
              className="lw-btn rounded-xl py-3 text-sm font-semibold text-white"
              style={{ background: "var(--accent)" }}
            >
              Learn {Math.min(newLeft, 10)} new
            </button>
          ) : null}
          <Link
            href="/decks"
            className="rounded-xl border py-3 text-center text-sm lw-muted"
            style={{ borderColor: "var(--border)" }}
          >
            Browse decks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 lw-fade-up">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Today</h1>
          <p className="text-xs lw-subtle">
            Review due cards · flip before you grade
          </p>
        </div>
        <div className="text-right text-xs lw-muted">
          <div>
            {Math.min(idx + 1, dueQueue.length)}/{dueQueue.length} due
          </div>
          {state.streak > 0 ? <div>🔥 {state.streak} day streak</div> : null}
        </div>
      </div>

      <FlashCard
        key={word.id}
        word={word}
        flipped={flipped}
        onFlip={() => setFlipped((f) => !f)}
        accent={accent}
      />

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => playWordAudio(word, "us")}
          className="lw-btn rounded-xl border py-3 text-sm font-medium lw-card"
          style={{ borderColor: "var(--border)" }}
        >
          US sound
        </button>
        <button
          type="button"
          onClick={() => playWordAudio(word, "uk")}
          className="lw-btn rounded-xl border py-3 text-sm font-medium lw-card"
          style={{ borderColor: "var(--border)" }}
        >
          UK sound
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed lw-subtle">
        Default accent: <strong className="lw-muted">{accent.toUpperCase()}</strong>
        . US is common for general English & TOEFL-style materials; UK for
        British English (often IELTS listening). Change in Settings.
      </p>

      <div className="mt-3">
        <GradeButtons
          enabled={flipped}
          onAgain={() => onGrade(false)}
          onGotIt={() => onGrade(true)}
        />
        {!flipped ? (
          <p className="mt-2 text-center text-[11px] lw-subtle">
            Reveal the card to enable Again / Got it
          </p>
        ) : null}
      </div>

      {newLeft > 0 ? (
        <button
          type="button"
          onClick={() => learnBatch()}
          className="mt-6 w-full text-center text-sm lw-muted hover:opacity-90"
        >
          + Learn new ({newLeft} left today)
        </button>
      ) : null}
    </div>
  );
}
