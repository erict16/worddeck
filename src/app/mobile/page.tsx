"use client";

import { useState } from "react";
import { submitMobileVote } from "@/lib/sync";
import { getSession } from "@/lib/auth";

const OPTIONS = [
  { id: "ios", label: "iOS", emoji: "" },
  { id: "android", label: "Android", emoji: "🤖" },
  { id: "either", label: "Either is fine", emoji: "✨" },
  { id: "web", label: "Web is enough", emoji: "🌐" },
] as const;

export default function MobileInterestPage() {
  const [pick, setPick] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!pick) return;
    setBusy(true);
    const u = getSession();
    await submitMobileVote({
      uid: u?.id,
      platform: pick,
      note: note.trim() || undefined,
    });
    setBusy(false);
    setDone(true);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 lw-fade-up">
      <div className="lw-card rounded-3xl border p-6 shadow-lg" style={{ borderColor: "var(--border)" }}>
        <p className="text-[11px] uppercase tracking-[0.2em] lw-subtle">
          Pocket edition?
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Would you open Lumen on your phone?
        </h1>
        <p className="mt-2 text-sm lw-muted leading-relaxed">
          No roadmap promises — just a pulse check. If enough people care (and
          maybe pay later), native apps become real.
        </p>

        {done ? (
          <div className="lw-pop mt-8 text-center">
            <div className="text-3xl">🙌</div>
            <p className="mt-2 font-medium">Got it — thank you.</p>
            <p className="text-sm lw-muted mt-1">Back to cards whenever you are ready.</p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-2">
              {OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPick(o.id)}
                  className="lw-btn rounded-2xl border px-3 py-4 text-left"
                  style={{
                    borderColor:
                      pick === o.id ? "var(--accent)" : "var(--border)",
                    background:
                      pick === o.id ? "var(--accent-soft)" : "transparent",
                  }}
                >
                  <div className="text-lg">{o.emoji}</div>
                  <div className="mt-1 text-sm font-medium">{o.label}</div>
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional: one line — why / when you study…"
              rows={2}
              className="mt-4 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)" }}
            />
            <button
              type="button"
              disabled={!pick || busy}
              onClick={() => void submit()}
              className="lw-btn mt-4 w-full rounded-xl py-3 text-sm font-semibold text-white"
              style={{ background: "var(--accent)" }}
            >
              Send pulse
            </button>
          </>
        )}
      </div>
    </div>
  );
}
