import type { Accent, Word } from "@/lib/types";

export function playWordAudio(word: Word, accent: Accent) {
  const url = accent === "uk" ? word.audio_uk : word.audio_us;
  if (url) {
    const a = new Audio(url);
    void a.play().catch(() => speak(word.word, accent));
    return;
  }
  speak(word.word, accent);
}

function speak(text: string, accent: Accent) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = accent === "uk" ? "en-GB" : "en-US";
  const voices = window.speechSynthesis.getVoices();
  const pref =
    voices.find((v) => v.lang === u.lang) ||
    voices.find((v) => v.lang.startsWith("en"));
  if (pref) u.voice = pref;
  window.speechSynthesis.speak(u);
}
