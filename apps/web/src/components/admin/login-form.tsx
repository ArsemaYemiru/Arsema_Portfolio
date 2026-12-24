"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/admin-api";
import { Button, Field, Spinner, inputClass } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/auth/login", { method: "POST", json: { email, password } });
      const next = new URLSearchParams(window.location.search).get("next");
      // Only same-site admin paths, never an arbitrary URL.
      router.replace(next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.status === 401) setError("Incorrect email or password.");
      else if (err instanceof ApiError && err.status === 429) setError("Too many attempts. Wait a minute and try again.");
      else if (err instanceof ApiError && err.status === 400) setError("Enter a valid email and your password.");
      else setError("Couldn't reach the server. Is the API running?");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5" aria-describedby={error ? "login-error" : undefined}>
      <Field label="Email">
        {(id) => <input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />}
      </Field>
      <Field label="Password">
        {(id) => (
          <input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        )}
      </Field>
      {error && (
        <p id="login-error" role="alert" className="rounded-[10px] border border-red-400/25 bg-red-400/[0.06] px-3.5 py-2.5 text-sm text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={busy} className="mt-1 w-full">
        {busy && <Spinner />} Sign in
      </Button>
    </form>
  );
}
