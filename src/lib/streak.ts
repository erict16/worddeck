/** Local calendar YYYY-MM-DD for streak/check-in. */
export function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function applyStudyDay(
  streak: number,
  lastStudyDate: string | null | undefined,
  today = localDateKey(),
): { streak: number; lastStudyDate: string } {
  if (lastStudyDate === today) {
    return { streak: Math.max(1, streak), lastStudyDate: today };
  }
  if (!lastStudyDate) {
    return { streak: 1, lastStudyDate: today };
  }
  const prev = new Date(`${lastStudyDate}T12:00:00`);
  const cur = new Date(`${today}T12:00:00`);
  const diff = Math.round((cur.getTime() - prev.getTime()) / 86_400_000);
  if (diff === 1) {
    return { streak: streak + 1, lastStudyDate: today };
  }
  return { streak: 1, lastStudyDate: today };
}
