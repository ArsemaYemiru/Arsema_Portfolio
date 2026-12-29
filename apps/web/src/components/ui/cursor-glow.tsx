"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/motion";

const INTERACTIVE = "a, button, [role=tab], summary, label";
const TEXT_ENTRY = "input, textarea, select, [contenteditable=true]";

/**
 * A soft amber glow that trails the mouse and swells over interactive elements.
 * Mouse/trackpad only; hidden over text fields and for reduced motion.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = usePrefersReducedMotion();
  const enabled = fine && !reduce;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let frame = 0;

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.18;
      pos.y += (target.y - pos.y) * 0.18;
      scale += (targetScale - scale) * 0.15;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      const t = e.target as Element | null;
      const overText = !!t?.closest(TEXT_ENTRY);
      targetScale = t?.closest(INTERACTIVE) ? 2.2 : 1;
      const show = !overText;
      if (show !== visible) {
        visible = show;
        el.style.opacity = show ? "1" : "0";
      }
    };
    const leave = () => {
      visible = false;
      el.style.opacity = "0";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="cursor-glow pointer-events-none fixed top-0 left-0 z-[60] size-8 rounded-full opacity-0 mix-blend-screen transition-opacity duration-300"
      style={{ background: "radial-gradient(circle, rgb(255 200 128 / 0.55) 0%, rgb(255 200 128 / 0.12) 45%, transparent 70%)" }}
    />
  );
}
