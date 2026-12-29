import Image from "next/image";
import type { PortraitMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

// Two fades multiplied together, so every edge of the photo melts into the page. The top fade is
// short to keep it off the face.
const fade = cn(
  "[mask-image:linear-gradient(to_right,transparent,black_22%,black_78%,transparent),linear-gradient(to_bottom,transparent,black_12%,black_68%,transparent)]",
  "[mask-composite:intersect]",
);

/** The uploaded photo, with no frame: its edges fade into the hero background. */
export function Portrait({ portrait }: { portrait: NonNullable<PortraitMeta> }) {
  const src = `/backend/portrait?v=${encodeURIComponent(portrait.updatedAt)}`;
  return (
    <div className={cn("relative aspect-[4/5] w-full sm:aspect-square lg:aspect-auto lg:min-h-[520px] lg:flex-1", fade)}>
      <Image src={src} alt={portrait.alt} fill priority unoptimized sizes="(min-width: 1024px) 480px, 100vw" className="object-cover object-[50%_35%]" />
    </div>
  );
}
