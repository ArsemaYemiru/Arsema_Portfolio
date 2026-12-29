"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, COUNTS_EVENT } from "@/lib/admin-api";
import { LOGO_EVENT } from "@/lib/logo";
import type { LogoMeta, Overview } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ignoreOwnVisits } from "@/lib/visitor";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button, LoadingBlock } from "./ui";

const nav = [
  { href: "/admin", label: "Overview", badge: null },
  { href: "/admin/projects", label: "Projects", badge: "repos" },
  { href: "/admin/messages", label: "Messages", badge: "messages" },
  { href: "/admin/cvs", label: "CVs", badge: null },
  { href: "/admin/experience", label: "Experience", badge: null },
  { href: "/admin/content", label: "Site text", badge: null },
] as const;

export function AdminShell({ initialLogo, children }: { initialLogo: LogoMeta; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<{ email: string } | null>(null);
  const [counts, setCounts] = useState<{ repos: number; messages: number }>({ repos: 0, messages: 0 });
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState(initialLogo);

  useEffect(() => {
    const onChange = (e: Event) => setLogo((e as CustomEvent<LogoMeta>).detail);
    window.addEventListener(LOGO_EVENT, onChange);
    return () => window.removeEventListener(LOGO_EVENT, onChange);
  }, []);

  // Session check; api() redirects to /admin/login on 401.
  useEffect(() => {
    api<{ email: string }>("/auth/me").then(
      (user) => {
        setMe(user);
        ignoreOwnVisits();
      },
      () => {},
    );
  }, []);

  const loadCounts = useCallback(() => {
    api<Overview>("/admin/overview").then(
      (o) => setCounts({ repos: o.repos.new, messages: o.messages.unread }),
      () => {},
    );
  }, []);

  useEffect(() => {
    if (!me) return;
    loadCounts();
    window.addEventListener(COUNTS_EVENT, loadCounts);
    const t = window.setInterval(loadCounts, 60_000);
    return () => {
      window.removeEventListener(COUNTS_EVENT, loadCounts);
      window.clearInterval(t);
    };
  }, [me, loadCounts]);

  async function signOut() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
  }

  if (!me) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <LoadingBlock label="Checking your session" />
      </div>
    );
  }

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <a href="/" target="_blank" rel="noopener" className="mb-6 flex items-center gap-3 px-2" title="View the public site (opens in a new tab)">
        <Logo logo={logo} />
        <span className="leading-tight">
          <span className="block font-display text-sm font-semibold">Portfolio admin</span>
          <span className="block text-[0.7rem] text-text-3">View site ↗</span>
        </span>
      </a>
      {nav.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = item.badge ? counts[item.badge] : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 items-center justify-between rounded-[10px] px-3 text-sm font-medium transition-colors",
              active ? "bg-raised text-text" : "text-text-2 hover:bg-hover hover:text-text",
            )}
          >
            {item.label}
            {count > 0 && (
              <span
                className="rounded-full bg-amber px-1.5 py-px font-mono text-[0.65rem] font-bold text-on-amber"
                aria-label={item.badge === "messages" ? `${count} unread` : `${count} new`}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto border-t border-line pt-4">
        <Link
          href="/admin/account"
          onClick={() => setOpen(false)}
          aria-current={pathname.startsWith("/admin/account") ? "page" : undefined}
          className={cn(
            "flex min-h-10 items-center rounded-[10px] px-3 text-sm font-medium transition-colors",
            pathname.startsWith("/admin/account") ? "bg-raised text-text" : "text-text-2 hover:bg-hover hover:text-text",
          )}
        >
          Account
        </Link>
        <Button variant="ghost" size="sm" className="mt-1 w-full justify-start" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-recess lg:block">{sidebar}</aside>

      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-recess/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-display text-sm font-semibold">Portfolio admin</span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button type="button" onClick={() => setOpen(true)} className="relative grid size-10 place-items-center rounded-[10px] border border-line" aria-label="Open menu">
            <MenuIcon className="size-5" />
            {counts.messages + counts.repos > 0 && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-amber" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 max-w-[85vw] border-r border-line bg-recess">
            <button type="button" onClick={() => setOpen(false)} className="absolute top-4 right-4 grid size-9 place-items-center rounded-[10px] border border-line" aria-label="Close menu">
              <CloseIcon className="size-4" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      {/* On smaller screens it sits in the top bar instead, next to the menu button. */}
      <div className="fixed top-4 right-4 z-30 hidden lg:block">
        <ThemeToggle className="bg-card shadow-lg" />
      </div>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
