"use client";

import { useEffect, useRef } from "react";
import { subscribeAuth } from "@/lib/auth";
import { pushUserState } from "@/lib/sync";
import { useUserState } from "@/components/UserStateProvider";

/** Debounced cloud push when logged in + Firebase configured. */
export function SyncBootstrap() {
  const { state, ready } = useUserState();
  const uidRef = useRef<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return subscribeAuth((u) => {
      uidRef.current = u?.id ?? null;
    });
  }, []);

  useEffect(() => {
    if (!ready || !uidRef.current) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const uid = uidRef.current;
      if (!uid) return;
      void pushUserState(uid, state);
    }, 2500);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [state, ready]);

  useEffect(() => {
    const flush = () => {
      const uid = uidRef.current;
      if (uid) void pushUserState(uid, state);
    };
    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
    };
  }, [state]);

  return null;
}
