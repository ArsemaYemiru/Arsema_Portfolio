"use client";

import { useEffect, useRef, useState } from "react";
import { contact, navItems } from "@/data/site";
import { cn, copyToClipboard, scrollToId } from "@/lib/utils";
import { useMagnetic } from "@/lib/motion";
import { useToast } from "@/components/ui/toast";
import { CloseIcon, GithubIcon, MailIcon, MenuIcon } from "@/components/ui/icons";

export function SiteHeader() {
  const progressRef = useRef<HTMLDivElement>(null);
  const hireRef = useRef<HTMLButtonElement>(null);
  useMagnetic(hireRef, 0.25);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toast = useToast();

  // Scroll progress (written straight to the DOM to avoid re-rendering on every frame).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Active section indication.
  useEffect(() => {
    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    const clearAtTop = () => {
      if (window.scrollY < window.innerHeight * 0.4) setActive("");
    };
    window.addEventListener("scroll", clearAtTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", clearAtTop);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  function go(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    setMenuOpen(false);
    scrollToId(id);
    history.replaceState(null, "", `#${id}`);
  }

  async function hire() {
    const ok = await copyToClipboard(contact.email);
    toast(ok ? `Email copied: ${contact.email}` : `Couldn't copy. Email: ${contact.email}`, ok ? "success" : "error");
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled || menuOpen ? "border-line bg-ink/85 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <a href="#top" onClick={(e) => go(e, "top")} className="flex items-center gap-3" aria-label="Arsema Yemiru, back to top">
          <span className="grid size-9 place-items-center rounded-[10px] border border-amber/30 bg-amber/[0.06] font-display text-[0.8rem] font-bold tracking-wide text-amber">
            AY
          </span>
          <span className="font-display text-[0.95rem] font-semibold tracking-tight">Arsema Yemiru</span>
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, item.id)}
                  aria-current={active === item.id ? "true" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[0.82rem] font-medium transition-colors",
                    active === item.id ? "text-text" : "text-text-2 hover:text-text",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-amber transition-transform duration-300",
                      active === item.id ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-10 items-center gap-2 rounded-full px-3.5 text-[0.82rem] font-medium text-text-2 transition-colors hover:bg-hover hover:text-text sm:inline-flex"
          >
            <GithubIcon className="size-4" />
            GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button
            ref={hireRef}
            type="button"
            onClick={hire}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-amber px-4 text-[0.82rem] font-semibold text-[#1a1306] transition-[background-color,transform] hover:bg-[#ffd59c] active:scale-[0.97]"
            aria-label={`Hire me: copy email address ${contact.email}`}
          >
            <MailIcon className="size-4" />
            Hire Me
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line-strong text-text lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className="drawer absolute inset-x-0 top-full bg-ink data-[open=true]:border-b data-[open=true]:border-line lg:hidden"
        data-open={menuOpen}
        inert={!menuOpen}
      >
        <div>
          <nav aria-label="Mobile" className="border-t border-line px-5 pt-3 pb-6 sm:px-8">
            <ul className="grid gap-1">
              {navItems.map((item, i) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, item.id)}
                    aria-current={active === item.id ? "true" : undefined}
                    className={cn(
                      "flex min-h-12 items-center justify-between rounded-[12px] px-4 font-display text-lg font-semibold",
                      active === item.id ? "bg-card text-amber" : "text-text hover:bg-card",
                    )}
                  >
                    {item.label}
                    <span className="font-mono text-xs text-text-3">0{i + 1}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 rounded-[12px] px-4 font-display text-lg font-semibold text-text-2 hover:bg-card"
                >
                  <GithubIcon className="size-5" /> GitHub
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden" aria-hidden="true">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-gradient-to-r from-amber-deep to-amber" />
      </div>
    </header>
  );
}
