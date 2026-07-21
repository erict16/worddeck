"use client";

export function SoftComplete({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="lw-pop lw-card rounded-2xl px-6 py-10 text-center shadow-lg">
      <div className="text-4xl" aria-hidden>
        ✓
      </div>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">{title}</h2>
      {subtitle ? (
        <p className="mt-2 text-sm lw-muted leading-relaxed">{subtitle}</p>
      ) : null}
    </div>
  );
}
