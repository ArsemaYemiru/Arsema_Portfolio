"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { ScaledFrame } from "@/components/previews/scaled-frame";
import { cn, prefersReducedMotion } from "@/lib/utils";

const src = (id: string) => `/backend/projects/images/${id}`;

/** A project's cover picture; clicking it opens every picture full screen. */
export function ProjectGallery({ title, images, sizes, className }: { title: string; images: string[]; sizes?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`View ${images.length === 1 ? "the picture" : `${images.length} pictures`} of ${title} full screen`}
        className={cn("group/shot relative block aspect-video w-full cursor-zoom-in overflow-hidden bg-recess focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber", className)}
      >
        <Image
          src={src(images[0])}
          alt={`Screenshot of ${title}`}
          fill
          sizes={sizes ?? "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
          className="object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.03] motion-reduce:transition-none"
        />
        {images.length > 1 && (
          <span className="on-dark absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[0.65rem] text-text" aria-hidden="true">
            {images.length} pictures
          </span>
        )}
      </button>
      {/* Portalled out of the card, whose tilt effect would otherwise follow the pointer in here. */}
      {open &&
        createPortal(
          <Lightbox
            title={title}
            slides={images.map((id, i) => (
              <Image key={id} src={src(id)} alt={`${title}, picture ${i + 1} of ${images.length}`} fill sizes="100vw" loading={i < 2 ? "eager" : "lazy"} className="object-contain" />
            ))}
            onClose={() => setOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}

/** A project's illustrated preview, which opens full screen like a picture does. */
export function PreviewGallery({ title, cropHeight, children }: { title: string; cropHeight?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <div aria-hidden="true" inert>
        <ScaledFrame cropHeight={cropHeight}>{children}</ScaledFrame>
      </div>
      {/* Laid over the preview: a button can't contain the preview's own markup. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`View the illustrated preview of ${title} full screen`}
        className="absolute inset-0 z-10 size-full cursor-zoom-in transition-colors hover:bg-tint/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber"
      />
      {open &&
        createPortal(
          <Lightbox
            title={title}
            slides={[
              <div key="preview" className="grid size-full place-items-center px-3 sm:px-0">
                {/* As large as fits both ways, at the preview's own proportions. */}
                <div role="img" aria-label={`Illustrated preview of ${title}, using sample data`} className="w-[min(100%,calc((100dvh-5.5rem)*1.6))] overflow-hidden rounded-[12px]">
                  <div aria-hidden="true" inert>
                    <ScaledFrame>{children}</ScaledFrame>
                  </div>
                </div>
              </div>,
            ]}
            onClose={() => setOpen(false)}
          />,
          document.body,
        )}
    </div>
  );
}

/** Full-screen pictures in a sideways scroller: swipe, trackpad, arrow keys or the buttons. */
function Lightbox({ title, slides, onClose }: { title: string; slides: React.ReactNode[]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = slides.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
      dialog?.close();
    };
  }, []);

  function go(to: number) {
    const track = trackRef.current;
    if (!track || to < 0 || to >= slides.length) return;
    track.scrollTo({ left: to * track.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  const arrow = "absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-black/60 text-text transition-colors hover:bg-black disabled:opacity-30 sm:grid";

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Pictures of ${title}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        go(index + (e.key === "ArrowRight" ? 1 : -1));
      }}
      className="on-dark fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 text-text backdrop:bg-black"
    >
      <div
        ref={trackRef}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none]"
      >
        {slides.map((slide, i) => (
          <div key={i} className="relative h-full w-full shrink-0 snap-center snap-always">
            <div className="absolute inset-x-0 top-16 bottom-6 sm:inset-x-20">
              {slide}
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-3 sm:px-5">
        <p className="min-w-0 truncate font-display font-bold">{title}</p>
        <div className="flex shrink-0 items-center gap-4">
          {many && (
            <p className="font-mono text-xs text-text-2" aria-live="polite">
              {index + 1} / {slides.length}
            </p>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="pointer-events-auto grid size-10 place-items-center rounded-full border border-line-strong bg-black/60 hover:bg-black">
            <CloseIcon className="size-5" />
          </button>
        </div>
      </div>
      {many && (
        <>
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous picture" className={cn(arrow, "left-4")}>
            <ChevronLeftIcon className="size-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next picture" className={cn(arrow, "right-4")}>
            <ChevronRightIcon className="size-5" />
          </button>
        </>
      )}
    </dialog>
  );
}
