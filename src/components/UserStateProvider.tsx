"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  defaultUserState,
  type UserSettings,
  type UserState,
} from "@/lib/types";
import { loadState, saveState } from "@/lib/storage";
import { gradeCard } from "@/lib/srs";
import { applyStudyDay, localDateKey } from "@/lib/streak";
import { mergeProgress } from "@/lib/merge";

type Ctx = {
  state: UserState;
  ready: boolean;
  grade: (wordId: string, good: boolean) => void;
  registerNew: (wordId: string) => boolean;
  patchSettings: (partial: Partial<UserSettings>) => void;
  replaceState: (next: UserState) => void;
  mergeRemote: (remote: UserState) => void;
};

const UserStateContext = createContext<Ctx | null>(null);

export function UserStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(defaultUserState);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const s = loadState();
    setState(s);
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "lumen:state:v1") setState(loadState());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persist = useCallback((next: UserState) => {
    const stamped = { ...next, updatedAt: Date.now() };
    setState(stamped);
    saveState(stamped);
  }, []);

  const grade = useCallback(
    (wordId: string, good: boolean) => {
      const cur = stateRef.current;
      const now = Date.now();
      const card = gradeCard(cur.progress[wordId], good, now);
      const study = applyStudyDay(cur.streak, cur.lastStudyDate);
      persist({
        ...cur,
        progress: { ...cur.progress, [wordId]: card },
        streak: study.streak,
        lastStudyDate: study.lastStudyDate,
      });
    },
    [persist],
  );

  /** Mark a brand-new card as introduced today; respects daily cap. */
  const registerNew = useCallback(
    (wordId: string) => {
      const cur = stateRef.current;
      // already in progress map → not a fresh "new" intro
      if (cur.progress[wordId]) return false;
      const today = localDateKey();
      let count = cur.newLearnedCount;
      let on = cur.newLearnedOn;
      if (on !== today) {
        on = today;
        count = 0;
      }
      if (count >= cur.settings.newPerDay) return false;
      const now = Date.now();
      persist({
        ...cur,
        progress: {
          ...cur.progress,
          [wordId]: { box: 0, due: now, seen: 0, updatedAt: now },
        },
        newLearnedOn: on,
        newLearnedCount: count + 1,
      });
      return true;
    },
    [persist],
  );

  const patchSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      const cur = stateRef.current;
      persist({
        ...cur,
        settings: { ...cur.settings, ...partial },
      });
    },
    [persist],
  );

  const replaceState = useCallback(
    (next: UserState) => {
      persist(next);
    },
    [persist],
  );

  const mergeRemote = useCallback(
    (remote: UserState) => {
      const cur = stateRef.current;
      const progress = mergeProgress(cur.progress, remote.progress ?? {});
      const remoteNewer = (remote.updatedAt ?? 0) > (cur.updatedAt ?? 0);
      persist({
        progress,
        settings: remoteNewer
          ? { ...cur.settings, ...remote.settings }
          : { ...remote.settings, ...cur.settings },
        streak: Math.max(cur.streak, remote.streak ?? 0),
        lastStudyDate:
          (remote.lastStudyDate || "") > (cur.lastStudyDate || "")
            ? remote.lastStudyDate
            : cur.lastStudyDate,
        newLearnedOn: cur.newLearnedOn,
        newLearnedCount: cur.newLearnedCount,
        updatedAt: Date.now(),
      });
    },
    [persist],
  );

  const value = useMemo(
    () => ({
      state,
      ready,
      grade,
      registerNew,
      patchSettings,
      replaceState,
      mergeRemote,
    }),
    [state, ready, grade, registerNew, patchSettings, replaceState, mergeRemote],
  );

  return (
    <UserStateContext.Provider value={value}>
      {children}
    </UserStateContext.Provider>
  );
}

export function useUserState() {
  const ctx = useContext(UserStateContext);
  if (!ctx) throw new Error("useUserState within provider");
  return ctx;
}
