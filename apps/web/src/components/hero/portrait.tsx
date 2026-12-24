import Image from "next/image";
import type { PortraitMeta } from "@/lib/types";
import { contact } from "@/data/site";

/** The uploaded photo, framed like the rest of the hero, with the current role as a caption. */
export function PortraitCard({ portrait, currentRole }: { portrait: NonNullable<PortraitMeta>; currentRole: { role: string; organization: string } | null }) {
  const src = `/backend/portrait?v=${encodeURIComponent(portrait.updatedAt)}`;
  return (
    <figure className="relative aspect-[4/5] w-full overflow-hidden rounded-[16px] border border-line bg-recess sm:aspect-[5/5] lg:aspect-auto lg:min-h-[520px] lg:flex-1">
      <Image src={src} alt={portrait.alt} fill priority unoptimized sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0D0E11] via-[#0D0E11]/70 to-transparent" aria-hidden="true" />
      <span className="pointer-events-none absolute top-3 right-3 size-3 border-t border-r border-amber/70" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 left-3 size-3 border-b border-l border-amber/70" aria-hidden="true" />
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          {currentRole && (
            <>
              <p className="label-mono flex items-center gap-2 text-[0.6rem] text-amber">
                <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
                Currently
              </p>
              <p className="mt-1.5 truncate font-display text-lg font-bold text-text">{currentRole.role}</p>
              <p className="truncate text-sm text-text-2">{currentRole.organization}</p>
            </>
          )}
        </div>
        <p className="label-mono shrink-0 text-right text-[0.58rem] text-text-2">
          {contact.location}
          <br />
          <span className="text-text-3">9.03°N 38.74°E</span>
        </p>
      </figcaption>
    </figure>
  );
}
