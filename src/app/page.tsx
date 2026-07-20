"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import wordsData from "@/data/words.json";

type Def = { pos: string; gloss: string };
type Word = {
  id: string;
  word: string;
  ipa_uk: string;
  ipa_us: string;
  defs: Def[];
  examples: string[];
  audio_uk: string;
  audio_us: string;
  cefr: string;
};

const WORDS = wordsData as Word[];
const KEY = "worddeck:progress:v1";

type Progress = Record<string, { box: number; due: number; seen: number }>;

function loadProgress(): Progress {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Progress;
  } catch {
    return {};
  }
}

function saveProgress(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

function playUrl(url: string) {
  if (!url) return;
  const a = new Audio(url);
  void a.play().catch(() => {
    /* autoplay / cors */
  });
}

function speak(word: string, lang: "en-GB" | "en-US") {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(word);
  u.lang = lang;
  const voices = window.speechSynthesis.getVoices();
  const pref =
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
  if (pref) u.voice = pref;
  window.speechSynthesis.speak(u);
}

export default function Home() {
  const [prog, setProg] = useState<Progress>({});
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<"due" | "all">("due");

  useEffect(() => {
    setProg(loadProgress());
    setReady(true);
    // warm voices
    window.speechSynthesis?.getVoices();
  }, []);

  const queue = useMemo(() => {
    const now = Date.now();
    if (filter === "all") return WORDS;
    const due = WORDS.filter((w) => {
      const p = prog[w.id];
      if (!p) return true;
      return p.due <= now;
    });
    return due.length ? due : WORDS;
  }, [prog, filter]);

  const word = queue[Math.min(idx, Math.max(0, queue.length - 1))] || WORDS[0];

  const go = useCallback(
    (delta: number) => {
      setFlipped(false);
      setIdx((i) => {
        const n = queue.length || 1;
        return (i + delta + n) % n;
      });
    },
    [queue.length],
  );

  const grade = (good: boolean) => {
    if (!word) return;
    const prev = prog[word.id] || { box: 0, due: 0, seen: 0 };
    const box = good ? Math.min(5, prev.box + 1) : 0;
    const days = [0, 1, 2, 4, 7, 15][box] ?? 1;
    const next: Progress = {
      ...prog,
      [word.id]: {
        box,
        due: Date.now() + days * 86400000,
        seen: prev.seen + 1,
      },
    };
    setProg(next);
    saveProgress(next);
    go(1);
  };

  const play = (which: "uk" | "us") => {
    if (!word) return;
    const url = which === "uk" ? word.audio_uk : word.audio_us;
    if (url) playUrl(url);
    else speak(word.word, which === "uk" ? "en-GB" : "en-US");
  };

  if (!ready || !word) {
    return (
      <div className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-100">
        Loading…
      </div>
    );
  }

  const seen = Object.keys(prog).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
        <div>
          <div className="text-lg font-semibold tracking-tight">WordDeck</div>
          <div className="text-xs text-zinc-500">
            IELTS mid · EN gloss · UK/US audio
          </div>
        </div>
        <div className="text-right text-xs text-zinc-400">
          <div>
            {idx + 1}/{queue.length}
          </div>
          <div>{seen} started</div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-10">
        <div className="mb-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setFilter("due");
              setIdx(0);
              setFlipped(false);
            }}
            className={`rounded-full px-3 py-1 text-xs ${
              filter === "due"
                ? "bg-sky-500 text-white"
                : "bg-zinc-800 text-zinc-300"
            }`}
          >
            Review
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setIdx(0);
              setFlipped(false);
            }}
            className={`rounded-full px-3 py-1 text-xs ${
              filter === "all"
                ? "bg-sky-500 text-white"
                : "bg-zinc-800 text-zinc-300"
            }`}
          >
            All words
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 text-left shadow-xl transition hover:border-zinc-700 min-h-[280px]"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">
              {word.cefr}
            </span>
            <span className="text-[10px] text-zinc-500">
              tap to {flipped ? "hide" : "show"}
            </span>
          </div>
          <div className="text-3xl font-semibold tracking-tight">
            {word.word}
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-zinc-400">
            {word.ipa_uk ? <span>UK {word.ipa_uk}</span> : null}
            {word.ipa_us ? <span>US {word.ipa_us}</span> : null}
          </div>

          {flipped ? (
            <div className="mt-5 space-y-3 border-t border-zinc-800 pt-4">
              {word.defs.map((d, i) => (
                <p key={i} className="text-sm leading-relaxed text-zinc-200">
                  {d.pos ? (
                    <span className="mr-2 text-sky-400/90">{d.pos}</span>
                  ) : null}
                  {d.gloss}
                </p>
              ))}
              {word.examples.map((ex, i) => (
                <p key={i} className="text-sm italic text-zinc-400">
                  “{ex}”
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-zinc-500">
              Recall the meaning, then reveal.
            </p>
          )}
        </button>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => play("uk")}
            className="rounded-xl bg-zinc-900 border border-zinc-800 py-3 text-sm font-medium hover:bg-zinc-800"
          >
            UK sound
          </button>
          <button
            type="button"
            onClick={() => play("us")}
            className="rounded-xl bg-zinc-900 border border-zinc-800 py-3 text-sm font-medium hover:bg-zinc-800"
          >
            US sound
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => grade(false)}
            className="rounded-xl bg-rose-500/15 border border-rose-500/30 py-3 text-sm font-semibold text-rose-300"
          >
            Again
          </button>
          <button
            type="button"
            onClick={() => grade(true)}
            className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 py-3 text-sm font-semibold text-emerald-300"
          >
            Got it
          </button>
        </div>

        <div className="mt-3 flex justify-between">
          <button
            type="button"
            onClick={() => go(-1)}
            className="text-sm text-zinc-500 hover:text-zinc-300"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="text-sm text-zinc-500 hover:text-zinc-300"
          >
            Next →
          </button>
        </div>
      </main>
    </div>
  );
}
