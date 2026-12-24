"use client";

import { forwardRef, useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }>(
  function Button({ variant = "secondary", size = "md", className, type = "button", ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
          size === "md" ? "min-h-10 px-4 text-[0.82rem]" : "min-h-8 px-3 text-xs",
          variant === "primary" && "bg-amber text-[#1a1306] hover:bg-[#ffd59c]",
          variant === "secondary" && "border border-line-strong bg-card text-text hover:bg-hover",
          variant === "ghost" && "text-text-2 hover:bg-hover hover:text-text",
          variant === "danger" && "border border-red-400/30 text-red-300 hover:bg-red-400/10",
          className,
        )}
        {...props}
      />
    );
  },
);

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[16px] border border-line bg-card", className)} {...props} />;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-text-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Badge({ tone = "default", children, className }: { tone?: "default" | "amber" | "sky" | "green" | "red"; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.62rem] tracking-wide uppercase",
        tone === "default" && "border-line-strong text-text-3",
        tone === "amber" && "border-amber/30 bg-amber/[0.08] text-amber",
        tone === "sky" && "border-sky/30 bg-sky/[0.08] text-sky",
        tone === "green" && "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-300",
        tone === "red" && "border-red-400/30 bg-red-400/[0.08] text-red-300",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: (id: string) => React.ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono mb-2 block text-[0.62rem] text-text-3">
        {label}
      </label>
      {children(id)}
      {hint && !error && <p className="mt-1.5 text-xs text-text-3">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-[10px] border border-line bg-recess px-3.5 py-2.5 text-sm text-text placeholder:text-text-3 outline-none transition-colors focus:border-amber/60";

export function Spinner({ className }: { className?: string }) {
  return <span className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)} aria-hidden="true" />;
}

export function LoadingBlock({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-16 text-sm text-text-3" role="status">
      <Spinner /> {label}…
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 border-red-400/25 p-5" role="alert">
      <p className="text-sm text-red-300">{message}</p>
      {onRetry && (
        <Button size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </Card>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {body && <p className="max-w-sm text-sm text-text-2">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </Card>
  );
}

/** A destructive button that asks "Sure?" on the first click. */
export function ConfirmButton({ onConfirm, children, confirmLabel = "Click again to confirm", size = "sm" }: { onConfirm: () => void; children: React.ReactNode; confirmLabel?: string; size?: "sm" | "md" }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 3500);
    return () => window.clearTimeout(t);
  }, [armed]);
  return (
    <Button
      variant="danger"
      size={size}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}

export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number }[]; label: string }) {
  return (
    <div className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none]">
      <div role="tablist" aria-label={label} className="inline-flex gap-1 rounded-full border border-line bg-recess p-1">
        {items.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={t.id === value}
            onClick={() => onChange(t.id)}
            className={cn(
              "flex min-h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors",
              t.id === value ? "bg-raised text-text" : "text-text-3 hover:text-text",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className={cn("font-mono text-[0.65rem]", t.id === value ? "text-amber" : "")}>{t.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm text-text-2"
    >
      <span className={cn("relative h-5 w-9 rounded-full border transition-colors", checked ? "border-amber/50 bg-amber/30" : "border-line-strong bg-recess")}>
        <span className={cn("absolute top-0.5 size-3.5 rounded-full transition-all", checked ? "left-[18px] bg-amber" : "left-0.5 bg-text-3")} />
      </span>
      {label}
    </button>
  );
}
