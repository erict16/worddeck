"use client";

import { useUserState } from "@/components/UserStateProvider";
import { allWords } from "@/lib/words";
import { isKnown, hasStarted } from "@/lib/srs";
import { localDateKey } from "@/lib/streak";

export default function StatsPage() {
  const { state, ready } = useUserState();
  if (!ready) {
    return (
      <div className="grid min-h-[40vh] place-items-center lw-muted">Loading…</div>
    );
  }
  const started = allWords.filter((w) => hasStarted(state.progress[w.id])).length;
  const known = allWords.filter((w) => isKnown(state.progress[w.id])).length;
  const today = localDateKey();
  const studiedToday = state.lastStudyDate === today;

  return (
    <div className="mx-auto max-w-lg px-4 py-6 lw-fade-up">
      <h1 className="text-lg font-semibold tracking-tight">Stats</h1>
      <p className="text-sm lw-muted">Simple progress — no noise.</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          { label: "Streak", value: `${state.streak}d` },
          { label: "Check-in", value: studiedToday ? "Today ✓" : "Not yet" },
          { label: "Started", value: String(started) },
          { label: "Known", value: String(known) },
        ].map((c) => (
          <div
            key={c.label}
            className="lw-card rounded-2xl border p-4"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="text-[11px] uppercase tracking-wider lw-subtle">
              {c.label}
            </div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">
              {c.value}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs lw-subtle leading-relaxed">
        “Known” means box ≥ 4 on the spaced schedule — you have recalled it
        successfully several times. Finish the deck by keeping Today clear and
        learning a few new cards each day.
      </p>
    </div>
  );
}
