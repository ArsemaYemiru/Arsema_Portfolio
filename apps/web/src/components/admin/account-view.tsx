"use client";

import { useState } from "react";
import { api } from "@/lib/admin-api";
import { useToast } from "@/components/ui/toast";
import { Button, Card, Field, PageHeader, Spinner, inputClass } from "./ui";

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
      <PageHeader title="Account" description="Change the password you use to sign in to this dashboard." />
      <Card className="max-w-lg p-5 sm:p-6">
        <form onSubmit={submit} noValidate className="grid gap-5">
          <h2 className="font-display text-lg font-bold">Change password</h2>
          <Field label="Current password" error={errors.current}>
            {(id) => (
              <input id={id} type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} aria-invalid={!!errors.current} className={inputClass} />
            )}
          </Field>
          <Field label="New password" hint={`At least ${MIN} characters. A few random words work well.`} error={errors.next}>
            {(id) => (
              <input id={id} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} aria-invalid={!!errors.next} className={inputClass} />
            )}
          </Field>
          <Field label="Confirm new password" error={errors.confirm}>
            {(id) => (
              <input id={id} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} className={inputClass} />
            )}
          </Field>
          <p className="text-xs text-text-3">Changing it signs you out everywhere else; you stay signed in here.</p>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={busy}>
              {busy && <Spinner />} Change password
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
