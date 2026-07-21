"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  authBackend,
  registerWithEmail,
  signInWithEmail,
  signInWithGoogle,
} from "@/lib/auth";
import { pullUserState } from "@/lib/sync";
import { useUserState } from "@/components/UserStateProvider";
import { loadState } from "@/lib/storage";
import type { UserState } from "@/lib/types";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { mergeRemote, replaceState } = useUserState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mergePrompt, setMergePrompt] = useState<{
    local: UserState;
    cloud: UserState;
  } | null>(null);

  useEffect(() => {
    // warm
  }, []);

  const afterAuth = async (uid: string) => {
    const cloud = await pullUserState(uid);
    const local = loadState();
    const localBusy = Object.keys(local.progress).length > 0;
    const cloudBusy = cloud && Object.keys(cloud.progress).length > 0;
    if (localBusy && cloudBusy && cloud) {
      setMergePrompt({ local, cloud });
      return;
    }
    if (cloudBusy && cloud) mergeRemote(cloud);
    else if (localBusy) {
      // keep local; sync hook will push
    }
    router.replace("/");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res =
      mode === "register"
        ? await registerWithEmail({
            email,
            password,
            displayName: name,
          })
        : await signInWithEmail({ email, password });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    await afterAuth(res.user.id);
  };

  const onGoogle = async () => {
    setBusy(true);
    setError(null);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    await afterAuth(res.user.id);
  };

  if (mergePrompt) {
    return (
      <div className="lw-card rounded-2xl border p-5 space-y-3" style={{ borderColor: "var(--border)" }}>
        <h2 className="font-semibold">Progress on two places</h2>
        <p className="text-sm lw-muted">
          This device and the cloud both have study data. Choose one base (we
          still merge card-by-card when possible).
        </p>
        <button
          type="button"
          className="lw-btn w-full rounded-xl py-2.5 text-sm font-semibold text-white"
          style={{ background: "var(--accent)" }}
          onClick={() => {
            replaceState(mergePrompt.local);
            setMergePrompt(null);
            router.replace("/");
          }}
        >
          Keep this device
        </button>
        <button
          type="button"
          className="lw-btn w-full rounded-xl border py-2.5 text-sm"
          style={{ borderColor: "var(--border)" }}
          onClick={() => {
            replaceState(mergePrompt.cloud);
            setMergePrompt(null);
            router.replace("/");
          }}
        >
          Use cloud
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs lw-subtle">
        Backend: <strong>{authBackend()}</strong>
        {authBackend() === "local"
          ? " (demo — add Firebase env to go live)"
          : " (Firebase)"}
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={() => void onGoogle()}
        className="lw-btn w-full rounded-xl border py-3 text-sm font-medium"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        Continue with Google
      </button>
      <div className="text-center text-[11px] lw-subtle">or email</div>
      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "register" ? (
          <input
            className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
            style={{ borderColor: "var(--border)" }}
            placeholder="Display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : null}
        <input
          type="email"
          required
          className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
          style={{ borderColor: "var(--border)" }}
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          required
          minLength={6}
          className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm"
          style={{ borderColor: "var(--border)" }}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? (
          <p className="text-sm" style={{ color: "var(--danger)" }}>
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="lw-btn w-full rounded-xl py-3 text-sm font-semibold text-white"
          style={{ background: "var(--accent)" }}
        >
          {mode === "register" ? "Create account" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
