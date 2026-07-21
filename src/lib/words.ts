import wordsJson from "@/data/words.json";
import type { Word } from "@/lib/types";

export const allWords = wordsJson as Word[];

export function wordsForDeck(deckId: string): Word[] {
  return allWords.filter((w) => w.deckId === deckId);
}

export function getWord(id: string): Word | undefined {
  return allWords.find((w) => w.id === id);
}
