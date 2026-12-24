"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckIcon, AlertIcon } from "./icons";

type ToastTone = "success" | "error";
type Toast = { id: number; message: string; tone: ToastTone };
type ToastFn = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<ToastFn>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [visible, setVisible] = useState(false);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const show = useCallback<ToastFn>((message, tone = "success") => {
    clearTimers();
    setToast({ id: Date.now(), message, tone });
    setVisible(true);
    timers.current.push(window.setTimeout(() => setVisible(false), 2600));
    timers.current.push(window.setTimeout(() => setToast(null), 3000));
  }, []);

  useEffect(() => clearTimers, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4"
      >
        {toast && (
          <div
            key={toast.id}
            data-visible={visible}
            className="flex items-center gap-3 rounded-full border border-line-strong bg-raised/95 py-2.5 pr-5 pl-3 text-sm text-text shadow-[0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur transition-all duration-300 data-[visible=false]:translate-y-3 data-[visible=false]:opacity-0 animate-fade-up"
          >
            <span
              className={
                toast.tone === "success"
                  ? "grid size-6 place-items-center rounded-full bg-amber/15 text-amber"
                  : "grid size-6 place-items-center rounded-full bg-red-400/15 text-red-300"
              }
            >
              {toast.tone === "success" ? <CheckIcon className="size-3.5" /> : <AlertIcon className="size-3.5" />}
            </span>
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
