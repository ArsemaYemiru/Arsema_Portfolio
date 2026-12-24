"use client";

import { useId, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { buttonStyles } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils";

type Fields = { name: string; email: string; phone: string; message: string; website: string };
type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = { name: "", email: "", phone: "", message: "", website: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s()-]{7,20}$/;

/** Mirrors the API's rules so most mistakes are caught before sending. */
function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name";
  if (!EMAIL.test(f.email.trim())) e.email = "Please enter a valid email address";
  if (f.phone.trim() && !PHONE.test(f.phone.trim())) e.phone = "Please enter a valid phone number";
  if (f.message.trim().length < 10) e.message = "Message must be at least 10 characters";
  if (f.message.length > 4000) e.message = "Message must be 4000 characters or fewer";
  return e;
}

function serverErrors(messages: string[]): Errors {
  const e: Errors = {};
  for (const m of messages) {
    const [field, ...rest] = m.split(":");
    if (field in empty) e[field as keyof Fields] = rest.join(":").trim();
  }
  return e;
}

export function ContactForm() {
  const toast = useToast();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/backend/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...fields, phone: fields.phone.trim() }),
      });
      if (res.ok) {
        setStatus("sent");
        setFields(empty);
        toast("Message sent. Thank you!");
        return;
      }
      if (res.status === 429) toast("Too many messages. Please try again in a few minutes.", "error");
      else if (res.status === 400) {
        const body = (await res.json().catch(() => ({}))) as { message?: string[] };
        setErrors(serverErrors(body.message ?? []));
        toast("Please check the highlighted fields.", "error");
      } else toast("Couldn't send your message. Please email me directly.", "error");
    } catch {
      toast("Network error. Please try again or email me directly.", "error");
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div className="flex min-h-[340px] animate-fade-up flex-col items-start justify-center rounded-[12px] border border-amber/25 bg-amber/[0.05] p-7" role="status">
        <span className="grid size-11 place-items-center rounded-full bg-amber/15 text-amber">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold">Message sent</h3>
        <p className="mt-2 max-w-sm text-text-2">Thanks for reaching out. I&apos;ll get back to you by email or phone soon.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-6 text-sm font-semibold text-amber hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  const field = "w-full rounded-[10px] border bg-recess/80 px-4 py-3 text-[0.95rem] text-text placeholder:text-text-3 transition-colors outline-none focus:border-amber/60 focus:bg-recess";
  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-1.5 text-xs text-red-300">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Fields) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2" aria-label="Send me a message">
      <div>
        <label htmlFor={`${id}-name`} className="label-mono mb-2 block text-[0.62rem] text-text-3">
          Name *
        </label>
        <input id={`${id}-name`} name="name" autoComplete="name" value={fields.name} onChange={set("name")} className={cn(field, errors.name ? "border-red-400/60" : "border-line")} placeholder="Your name" {...aria("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="label-mono mb-2 block text-[0.62rem] text-text-3">
          Email *
        </label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" value={fields.email} onChange={set("email")} className={cn(field, errors.email ? "border-red-400/60" : "border-line")} placeholder="you@company.com" {...aria("email")} />
        {err("email")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-phone`} className="label-mono mb-2 block text-[0.62rem] text-text-3">
          Phone <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" value={fields.phone} onChange={set("phone")} className={cn(field, errors.phone ? "border-red-400/60" : "border-line")} placeholder="+251 9xx xxx xxx" {...aria("phone")} />
        {err("phone")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className="label-mono mb-2 flex justify-between text-[0.62rem] text-text-3">
          <span>Message *</span>
          <span className={fields.message.length > 4000 ? "text-red-300" : ""}>{fields.message.length}/4000</span>
        </label>
        <textarea id={`${id}-message`} name="message" rows={5} value={fields.message} onChange={set("message")} className={cn(field, "resize-y", errors.message ? "border-red-400/60" : "border-line")} placeholder="Tell me about your project, role, or idea…" {...aria("message")} />
        {err("message")}
      </div>
      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={set("website")} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={status === "sending"} className={cn(buttonStyles.base, buttonStyles.primary, "min-w-40")}>
          {status === "sending" ? "Sending…" : "Send message"}
          {status !== "sending" && (
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path d="M4 12h15M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
        <p className="text-xs text-text-3">I&apos;ll only use your details to reply.</p>
      </div>
    </form>
  );
}
