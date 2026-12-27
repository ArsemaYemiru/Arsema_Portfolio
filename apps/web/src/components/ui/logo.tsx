import Image from "next/image";
import { cn } from "@/lib/utils";

/** The AY logo (public/ay.png). Decorative: it always sits beside the name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("relative block size-10 shrink-0 overflow-hidden rounded-[10px] border border-amber/30", className)}>
      {/* The file has wide margins around the mark, so zoom in to keep it readable this small. */}
      <Image src="/ay.png" alt="" fill sizes="64px" loading="eager" className="scale-[1.25] object-cover" />
    </span>
  );
}
