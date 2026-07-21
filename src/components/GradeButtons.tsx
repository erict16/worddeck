"use client";

type Props = {
  enabled: boolean;
  onAgain: () => void;
  onGotIt: () => void;
};

export function GradeButtons({ enabled, onAgain, onGotIt }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        disabled={!enabled}
        onClick={onAgain}
        className="lw-btn rounded-xl border py-3 text-sm font-semibold"
        style={{
          borderColor: "rgba(251,113,133,0.35)",
          background: "rgba(251,113,133,0.12)",
          color: "var(--danger)",
        }}
      >
        Again
      </button>
      <button
        type="button"
        disabled={!enabled}
        onClick={onGotIt}
        className="lw-btn rounded-xl border py-3 text-sm font-semibold"
        style={{
          borderColor: "rgba(52,211,153,0.35)",
          background: "rgba(52,211,153,0.12)",
          color: "var(--ok)",
        }}
      >
        Got it
      </button>
    </div>
  );
}
