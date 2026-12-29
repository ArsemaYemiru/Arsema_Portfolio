"use client";

import { useId, useState } from "react";
import { api } from "@/lib/admin-api";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { cardLabel, LogoCard } from "./logo-card";
import { Button, Card, PageHeader, Spinner, inputClass } from "./ui";

const MIN = 12;

export function AccountView() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!current) found.current = "Enter your current password.";
    if (next.length < MIN) found.next = `Use at least ${MIN} characters.`;
    else if (next === current) found.next = "The new password must be different.";
    if (confirm !== next) found.confirm = "The passwords don't match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await api("/auth/password", { method: "POST", json: { currentPassword: current, newPassword: next } });
      setCurrent("");
      setNext("");
      setConfirm("");
      toast("Password changed — other devices were signed out");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't change the password";
      if (/current password/i.test(message)) setErrors({ current: "That isn't your current password." });
      else toast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Account" description="Manage your logo and the password you use to sign in to this dashboard." />
      <div className="grid gap-4 lg:grid-cols-2">
        <LogoCard />
        <Card className="p-5 sm:p-6">
          <form onSubmit={submit} noValidate className="flex h-full flex-col">
            <h2 className="font-display text-lg font-bold">Change password</h2>
            <p className="mt-1 text-sm text-text-2">Change the password you use to sign in to this dashboard.</p>
            <div className="mt-6 mb-6 grid gap-5">
              <PasswordField label="Current password" placeholder="Enter current password" autoComplete="current-password" value={current} onChange={setCurrent} error={errors.current} />
              <PasswordField
                label="New password"
                placeholder="Enter new password"
                autoComplete="new-password"
                value={next}
                onChange={setNext}
                error={errors.next}
                hint={`At least ${MIN} characters. A few random words work well.`}
                aside={<span className={cn("font-mono text-xs", next.length >= MIN ? "text-good" : "text-text-2")}>{`${next.length} / ${MIN}+`}</span>}
              />
              <PasswordField
                label="Confirm new password"
                placeholder="Re-enter new password"
                autoComplete="new-password"
                value={confirm}
                onChange={setConfirm}
                error={errors.confirm}
                hint="Changing it signs you out everywhere else; you stay signed in here."
              />
            </div>
            <div className="mt-auto flex justify-end border-t border-line pt-4">
              <Button type="submit" variant="primary" disabled={busy}>
                {busy && <Spinner />} Change password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}

function PasswordField({ label, value, onChange, error, hint, aside, ...input }: { label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string; aside?: React.ReactNode; placeholder: string; autoComplete: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const note = error ?? hint;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={cardLabel}>
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(inputClass, "pr-12")}
          {...input}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-1 grid w-10 place-items-center text-text-2 hover:text-text"
        >
          {shown ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {note && (
        <p id={`${id}-note`} className={cn("mt-1.5 text-xs", error ? "text-bad" : "text-text-2")}>
          {note}
        </p>
      )}
    </div>
  );
}
