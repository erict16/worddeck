"use client";

import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10 lw-fade-up">
      <h1 className="text-xl font-semibold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm lw-muted">
        Google or email. You can keep studying as a guest first.
      </p>
      <div className="mt-6">
        <AuthForm mode="register" />
      </div>
      <p className="mt-6 text-center text-sm lw-muted">
        Already have an account?{" "}
        <Link href="/login" style={{ color: "var(--accent)" }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
