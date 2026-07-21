import { doc, getDoc, setDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import type { UserState } from "@/lib/types";
import { defaultUserState } from "@/lib/types";

export async function pullUserState(uid: string): Promise<UserState | null> {
  const db = getDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<UserState>;
  return {
    ...defaultUserState(),
    ...data,
    settings: { ...defaultUserState().settings, ...data.settings },
    progress: data.progress ?? {},
  };
}

export async function pushUserState(uid: string, state: UserState): Promise<void> {
  const db = getDb();
  if (!db) return;
  await setDoc(
    doc(db, "users", uid),
    {
      progress: state.progress,
      settings: state.settings,
      streak: state.streak,
      lastStudyDate: state.lastStudyDate,
      newLearnedOn: state.newLearnedOn,
      newLearnedCount: state.newLearnedCount,
      updatedAt: state.updatedAt || Date.now(),
    },
    { merge: true },
  );
}

export async function submitMobileVote(input: {
  uid?: string | null;
  platform: string;
  note?: string;
}): Promise<boolean> {
  const db = getDb();
  if (!db) {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "lumen:mobile-vote",
        JSON.stringify({ ...input, at: Date.now() }),
      );
    }
    return true;
  }
  const id = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, "mobileVotes", id), {
    ...input,
    createdAt: Date.now(),
  });
  return true;
}
