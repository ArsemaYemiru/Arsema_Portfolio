"use client";

import { useRef, useState } from "react";
import type { PublishedCv } from "@/lib/types";
import { buttonStyles } from "@/components/ui/button-styles";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const FILE_URL = "/backend/cv/file";

function DownloadIcon(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}
function PrintIcon(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 01-1.5-1.5v-5A1.5 1.5 0 015 9h14a1.5 1.5 0 011.5 1.5v5A1.5 1.5 0 0119 17h-2" />
      <rect x="7" y="14" width="10" height="6" rx="1" />
    </svg>
  );
}

/** Download / print buttons for the published CV. Renders nothing when no CV is published. */
export function CvActions({ cv, variant = "secondary", className }: { cv: PublishedCv; variant?: "primary" | "secondary"; className?: string }) {
  const toast = useToast();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [printing, setPrinting] = useState(false);
  if (!cv) return null;

  const version = encodeURIComponent(cv.updatedAt);

  function print() {
    setPrinting(true);
    frame.current?.remove();
    const iframe = document.createElement("iframe");
    iframe.title = "CV for printing";
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    iframe.src = `${FILE_URL}?v=${version}`;
    iframe.onload = () => {
      setPrinting(false);
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Some browsers block printing a PDF from a frame: open it instead.
        window.open(`${FILE_URL}?v=${version}`, "_blank", "noopener");
      }
    };
    iframe.onerror = () => {
      setPrinting(false);
      toast("Couldn't load the CV for printing.", "error");
    };
    document.body.appendChild(iframe);
    frame.current = iframe;
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <a
        href={`${FILE_URL}?download=1&v=${version}`}
        download={cv.fileName}
        className={cn(buttonStyles.base, buttonStyles[variant])}
        aria-label={`Download CV (${cv.label}, PDF)`}
      >
        <DownloadIcon className="size-4" />
        Download CV
      </a>
      <button type="button" onClick={print} disabled={printing} className={cn(buttonStyles.base, buttonStyles.secondary)} aria-label="Print CV">
        <PrintIcon className="size-4" />
        {printing ? "Preparing…" : "Print CV"}
      </button>
    </div>
  );
}
