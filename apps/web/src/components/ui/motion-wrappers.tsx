"use client";

import { useRef } from "react";
import { useMagnetic, useTilt } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Wraps a button or link so it drifts toward the pointer. */
export function Magnetic({ children, strength = 0.3, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useMagnetic(ref, strength);
  return (
    <span ref={ref} className={cn("inline-flex will-change-transform", className)}>
      {children}
    </span>
  );
}

/** A card container that tilts toward the pointer with a moving sheen. */
export function TiltCard({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref);
  return (
    <div ref={ref} className={cn("tilt-card", className)} {...rest}>
      {children}
    </div>
  );
}
