/** Technical illustration: how frontend, mobile, API, and database layers connect. */
export function ArchitectureDiagram() {
  const node = "fill-[#1a1b1f] stroke-[rgb(255_255_255/0.12)]";
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full" role="img" aria-labelledby="arch-title arch-desc">
      <title id="arch-title">System architecture</title>
      <desc id="arch-desc">
        Web frontend and mobile app both call a NestJS REST and Socket.IO API, which persists data to PostgreSQL through Prisma.
      </desc>
      <defs>
        <pattern id="arch-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="rgb(255 255 255 / 0.06)" />
        </pattern>
        <marker id="arch-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L8 4L0 8z" fill="#FFC880" />
        </marker>
      </defs>
      <rect width="360" height="300" fill="url(#arch-dots)" />

      {/* connectors */}
      <g fill="none" strokeWidth="1.2">
        <path d="M92 78 V120 Q92 136 108 136 H160" stroke="#FFC880" strokeOpacity="0.7" markerEnd="url(#arch-arrow)" />
        <path d="M268 78 V120 Q268 136 252 136 H200" stroke="#7BD0FF" strokeOpacity="0.7" markerEnd="url(#arch-arrow)" />
        <path d="M180 164 V214" stroke="#FFC880" strokeOpacity="0.7" strokeDasharray="3 4" markerEnd="url(#arch-arrow)" />
      </g>

      {/* frontend */}
      <g>
        <rect x="24" y="28" width="136" height="50" rx="10" className={node} />
        <rect x="36" y="40" width="26" height="26" rx="6" fill="rgb(255 200 128 / 0.1)" stroke="#FFC880" strokeOpacity="0.4" />
        <path d="M42 48h14M42 53h10M42 58h12" stroke="#FFC880" strokeWidth="1.4" />
        <text x="72" y="50" className="fill-[#F5F5F5] font-display text-[11px] font-semibold">Web Frontend</text>
        <text x="72" y="65" className="fill-[#71717A] font-mono text-[8.5px]">Next.js · React</text>
      </g>

      {/* mobile */}
      <g>
        <rect x="200" y="28" width="136" height="50" rx="10" className={node} />
        <rect x="214" y="38" width="18" height="30" rx="4" fill="rgb(123 208 255 / 0.1)" stroke="#7BD0FF" strokeOpacity="0.45" />
        <path d="M220 63h6" stroke="#7BD0FF" strokeWidth="1.4" />
        <text x="242" y="50" className="fill-[#F5F5F5] font-display text-[11px] font-semibold">Mobile App</text>
        <text x="242" y="65" className="fill-[#71717A] font-mono text-[8.5px]">Expo · RN</text>
      </g>

      {/* api */}
      <g>
        <rect x="110" y="112" width="140" height="52" rx="10" fill="#211d16" stroke="#FFC880" strokeOpacity="0.45" />
        <text x="180" y="134" textAnchor="middle" className="fill-[#FFC880] font-display text-[12px] font-bold">API Layer</text>
        <text x="180" y="150" textAnchor="middle" className="fill-[#A1A1AA] font-mono text-[8.5px]">NestJS · REST · JWT · Socket.IO</text>
      </g>

      {/* database */}
      <g>
        <path d="M130 226 a50 9 0 0 1 100 0 v38 a50 9 0 0 1 -100 0z" className={node} />
        <ellipse cx="180" cy="226" rx="50" ry="9" fill="#202126" stroke="rgb(255 255 255 / 0.12)" />
        <path d="M130 245 a50 9 0 0 0 100 0" fill="none" stroke="rgb(255 255 255 / 0.08)" />
        <text x="180" y="256" textAnchor="middle" className="fill-[#F5F5F5] font-display text-[11px] font-semibold">PostgreSQL</text>
        <text x="180" y="290" textAnchor="middle" className="fill-[#71717A] font-mono text-[8.5px]">via Prisma ORM</text>
      </g>

      <text x="24" y="196" className="fill-[#71717A] font-mono text-[8px] tracking-[0.12em]">HTTPS / WS</text>
      <text x="276" y="196" className="fill-[#71717A] font-mono text-[8px] tracking-[0.12em]">SHARED</text>
      <text x="276" y="207" className="fill-[#71717A] font-mono text-[8px] tracking-[0.12em]">SCHEMAS</text>
    </svg>
  );
}
