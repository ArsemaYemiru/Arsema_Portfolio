import Image from "next/image";
import { logoSrc } from "@/lib/logo";
import type { LogoMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The logo tile. Decorative: it always sits beside the name. */
export function Logo({ logo, className }: { logo: LogoMeta; className?: string }) {
  return <LogoTile src={logo && logoSrc(logo)} className={className} />;
}

/** `src` is an uploaded logo; null shows the original, public/ay.png. `className` sets the size. */
export function LogoTile({ src, className = "size-10 rounded-[10px]" }: { src: string | null; className?: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden", !src && "border border-amber/30", className)}>
      {src ? (
        // Already a small PNG, so there is nothing for next/image to optimise.
        <Image src={src} alt="" fill unoptimized loading="eager" className="object-contain" />
      ) : (
        // This file has wide margins around the mark, so zoom in to keep it readable this small.
        <Image src="/ay.png" alt="" fill sizes="64px" loading="eager" className="scale-[1.25] object-cover" />
      )}
    </span>
  );
}
