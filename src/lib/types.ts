export type Accent = "us" | "uk";

export type ThemeId = "midnight" | "paper" | "mist" | "grove";

export type CardProgress = {
  box: number;
  due: number;
  seen: number;
  updatedAt: number;
};

export type ProgressMap = Record<string, CardProgress>;

export type Def = { pos: string; gloss: string };

export type Word = {
  id: string;
  word: string;
  ipa_uk: string;
  ipa_us: string;
  defs: Def[];
  examples: string[];
  audio_uk: string;
  audio_us: string;
  cefr: string;
  deckId: string;
};

export type DeckMeta = {
  id: string;
  title: string;
  description: string;
  cefr: string;
};

export type UserSettings = {
  theme: ThemeId;
  accent: Accent;
  newPerDay: 5 | 10 | 20;
};

export type UserState = {
  progress: ProgressMap;
  settings: UserSettings;
  streak: number;
  lastStudyDate: string | null;
  newLearnedOn: string | null;
  newLearnedCount: number;
  updatedAt: number;
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "midnight",
  accent: "us",
  newPerDay: 10,
};

export function defaultUserState(): UserState {
  return {
    progress: {},
    settings: { ...DEFAULT_SETTINGS },
    streak: 0,
    lastStudyDate: null,
    newLearnedOn: null,
    newLearnedCount: 0,
    updatedAt: 0,
  };
}
