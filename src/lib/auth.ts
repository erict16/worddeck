/**
 * Auth: Firebase when configured, else localStorage mock.
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

const KEY = "lumen:auth:v1";
const USERS_KEY = "lumen:auth-users:v1";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  provider: "email" | "google";
};

type Store = { session: AuthUser | null };
type UsersDb = Record<string, { password: string; user: AuthUser }>;

function parse<T>(raw: string | null, fb: T): T {
  if (!raw) return fb;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fb;
  }
}

function saveSession(session: AuthUser | null) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify({ session }));
  window.dispatchEvent(new Event("lumen:auth"));
}

export function getSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  return parse<Store>(localStorage.getItem(KEY), { session: null }).session;
}

function fromFb(u: User): AuthUser {
  return {
    id: u.uid,
    email: u.email ?? "",
    displayName: u.displayName || (u.email?.split("@")[0] ?? "Learner"),
    provider: u.providerData.some((p) => p.providerId === "google.com")
      ? "google"
      : "email",
  };
}

function mapErr(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "Account already exists. Sign in instead.";
    case "auth/invalid-email":
      return "Enter a valid email.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup closed.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Auth.";
    default:
      return code ? `Sign-in failed (${code}).` : "Sign-in failed.";
  }
}

export function authBackend(): "firebase" | "local" {
  return isFirebaseConfigured() ? "firebase" : "local";
}

export function subscribeAuth(cb: (u: AuthUser | null) => void): () => void {
  cb(getSession());
  const onLocal = () => cb(getSession());
  if (typeof window !== "undefined") {
    window.addEventListener("lumen:auth", onLocal);
  }
  let unsubFb: (() => void) | undefined;
  const fa = getFirebaseAuth();
  if (fa) {
    unsubFb = onAuthStateChanged(fa, (u) => {
      if (u) {
        const user = fromFb(u);
        saveSession(user);
        cb(user);
      } else if (authBackend() === "firebase") {
        saveSession(null);
        cb(null);
      }
    });
  }
  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("lumen:auth", onLocal);
    }
    unsubFb?.();
  };
}

export async function signOut(): Promise<void> {
  const fa = getFirebaseAuth();
  if (fa && authBackend() === "firebase") {
    try {
      await fbSignOut(fa);
    } catch {
      /* ignore */
    }
  }
  saveSession(null);
}

export async function registerWithEmail(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim() || email.split("@")[0];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email." };
  }
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }
  const fa = getFirebaseAuth();
  if (fa && authBackend() === "firebase") {
    try {
      const cred = await createUserWithEmailAndPassword(
        fa,
        email,
        input.password,
      );
      if (displayName) await updateProfile(cred.user, { displayName });
      const user = fromFb(cred.user);
      user.displayName = displayName;
      saveSession(user);
      return { ok: true, user };
    } catch (e: unknown) {
      const code =
        e && typeof e === "object" && "code" in e
          ? String((e as { code: string }).code)
          : "";
      return { ok: false, error: mapErr(code) };
    }
  }
  const db = parse<UsersDb>(localStorage.getItem(USERS_KEY), {});
  if (db[email]) return { ok: false, error: "Account already exists." };
  const user: AuthUser = {
    id: `u_${Date.now().toString(36)}`,
    email,
    displayName,
    provider: "email",
  };
  db[email] = { password: input.password, user };
  localStorage.setItem(USERS_KEY, JSON.stringify(db));
  saveSession(user);
  return { ok: true, user };
}

export async function signInWithEmail(input: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  const fa = getFirebaseAuth();
  if (fa && authBackend() === "firebase") {
    try {
      const cred = await signInWithEmailAndPassword(fa, email, input.password);
      const user = fromFb(cred.user);
      saveSession(user);
      return { ok: true, user };
    } catch (e: unknown) {
      const code =
        e && typeof e === "object" && "code" in e
          ? String((e as { code: string }).code)
          : "";
      return { ok: false, error: mapErr(code) };
    }
  }
  const db = parse<UsersDb>(localStorage.getItem(USERS_KEY), {});
  const row = db[email];
  if (!row || row.password !== input.password) {
    return { ok: false, error: "Invalid email or password." };
  }
  saveSession(row.user);
  return { ok: true, user: row.user };
}

export async function signInWithGoogle(): Promise<
  { ok: true; user: AuthUser } | { ok: false; error: string }
> {
  const fa = getFirebaseAuth();
  if (fa && authBackend() === "firebase") {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(fa, provider);
      const user = fromFb(cred.user);
      saveSession(user);
      return { ok: true, user };
    } catch (e: unknown) {
      const code =
        e && typeof e === "object" && "code" in e
          ? String((e as { code: string }).code)
          : "";
      return { ok: false, error: mapErr(code) };
    }
  }
  const user: AuthUser = {
    id: `g_${Date.now().toString(36)}`,
    email: "you@gmail.com",
    displayName: "Google User",
    provider: "google",
  };
  saveSession(user);
  return { ok: true, user };
}
