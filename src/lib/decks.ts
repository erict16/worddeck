import decksJson from "@/data/decks.json";
import type { DeckMeta } from "@/lib/types";

export const decks = decksJson as DeckMeta[];

export function getDeck(id: string): DeckMeta | null {
  return decks.find((d) => d.id === id) ?? null;
}
