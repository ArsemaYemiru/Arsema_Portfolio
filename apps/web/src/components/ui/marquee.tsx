/** A slow, seamless strip of technologies. Pauses on hover; stops for reduced motion. */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-display text-2xl font-bold tracking-tight text-text-3 transition-colors hover:text-amber md:text-3xl">{item}</span>
          <span className="size-1.5 rotate-45 bg-amber/60" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Technologies I work with" className="group relative overflow-hidden border-y border-line bg-recess py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-recess to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-recess to-transparent" />
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
