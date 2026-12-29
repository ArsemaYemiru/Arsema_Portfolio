import type { ProcessStepId } from "@/data/process";

const AMBER = "var(--color-amber)";
const SKY = "var(--color-sky)";
const LINE = "color-mix(in srgb, var(--color-tint) 18%, transparent)";
const PANEL = "var(--color-panel)";

const after = (s: number) => ({ animationDelay: `${s}s` });
/** Strokes with pathLength 1 draw themselves in (see `scene-draw` in globals.css). */
const draw = (s: number) => ({ pathLength: 1, className: "scene-draw", style: after(s) });

function Idea() {
  return (
    <>
      <circle cx="160" cy="72" r="54" fill={AMBER} className="scene-glow" />
      <g fill="none" stroke={AMBER} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M146 100c0-10-14-15-14-32a28 28 0 0 1 56 0c0 17-14 22-14 32z" {...draw(0)} />
        <path d="M148 109h24M152 117h16" {...draw(0.5)} />
        <path d="M151 72l9 8 9-8M160 80v20" {...draw(0.7)} />
        <path d="M160 24v-10M112 68h-10M208 68h10M126 34l-7-7M194 34l7-7" {...draw(0.9)} />
      </g>
      {[
        { x: 22, y: 34, w: 60, c: SKY, d: 0.6 },
        { x: 34, y: 92, w: 52, c: AMBER, d: 0.8 },
        { x: 236, y: 30, w: 52, c: AMBER, d: 1 },
        { x: 238, y: 90, w: 62, c: SKY, d: 1.2 },
      ].map((n) => (
        <g key={`${n.x}-${n.y}`} className="scene-pop" style={after(n.d)}>
          <rect x={n.x} y={n.y} width={n.w} height="28" rx="7" fill={PANEL} stroke={LINE} />
          <circle cx={n.x + 12} cy={n.y + 14} r="3.5" fill={n.c} />
          <path d={`M${n.x + 22} ${n.y + 14}h${n.w - 32}`} stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

function Design() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
      <rect x="44" y="18" width="164" height="112" rx="9" stroke={LINE} {...draw(0)} />
      <path d="M44 38h164" stroke={LINE} {...draw(0.4)} />
      <rect x="58" y="50" width="62" height="38" rx="5" stroke={SKY} {...draw(0.6)} />
      <path d="M132 54h62M132 66h48M132 78h56" stroke={LINE} {...draw(0.9)} />
      <path d="M58 104h38M106 104h38M154 104h38" stroke={AMBER} strokeWidth="8" {...draw(1.2)} />
      <rect x="230" y="34" width="50" height="96" rx="9" stroke={LINE} {...draw(0.8)} />
      <rect x="238" y="48" width="34" height="24" rx="4" stroke={SKY} {...draw(1.2)} />
      <path d="M240 84h30M240 94h20" stroke={LINE} {...draw(1.4)} />
      <path d="M244 114h22" stroke={AMBER} strokeWidth="8" {...draw(1.6)} />
    </g>
  );
}

function Build() {
  const lines = [
    { x: 68, w: 44, c: AMBER },
    { x: 80, w: 92, c: SKY },
    { x: 80, w: 64, c: "var(--color-text-2)" },
    { x: 92, w: 100, c: AMBER },
    { x: 92, w: 56, c: "var(--color-text-2)" },
    { x: 68, w: 28, c: SKY },
  ];
  return (
    <>
      <rect x="48" y="14" width="224" height="120" rx="10" fill={PANEL} stroke={LINE} />
      <path d="M48 34h224" stroke={LINE} />
      {[60, 70, 80].map((x) => (
        <circle key={x} cx={x} cy="24" r="2.6" fill={LINE} />
      ))}
      {lines.map((l, i) => (
        <rect key={i} x={l.x} y={45 + i * 14} width={l.w} height="5" rx="2.5" fill={l.c} fillOpacity="0.8" className="scene-type" style={after(i * 0.28)} />
      ))}
      <g className="scene-pop" style={after(1.8)}>
        <rect x="206" y="92" width="84" height="30" rx="15" fill={AMBER} />
        <text x="248" y="111" textAnchor="middle" fill="var(--color-on-amber)" className="font-display text-[12px] font-bold">
          It works
        </text>
      </g>
    </>
  );
}

function Test() {
  return (
    <>
      <rect x="64" y="12" width="192" height="124" rx="10" fill={PANEL} stroke={LINE} />
      {["Sign in", "Place an order", "Works on phones", "Data is safe"].map((t, i) => (
        <g key={t}>
          <circle cx="86" cy={34 + i * 27} r="8.5" fill="none" stroke={LINE} strokeWidth="1.5" />
          <g className="scene-pop" style={after(0.3 + i * 0.4)}>
            <circle cx="86" cy={34 + i * 27} r="8.5" fill="var(--color-good)" fillOpacity="0.18" stroke="var(--color-good)" strokeWidth="1.5" />
            <path d={`M82 ${34 + i * 27}l3 3 5.5-6`} fill="none" stroke="var(--color-good)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="106" y={38 + i * 27} fill="var(--color-text)" className="font-sans text-[12px]">
            {t}
          </text>
        </g>
      ))}
    </>
  );
}

function Launch() {
  return (
    <>
      {[
        [58, 40],
        [96, 92],
        [232, 34],
        [268, 82],
        [40, 116],
        [286, 122],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="var(--color-text)" fillOpacity="0.5" className="scene-pop" style={after(i * 0.12)} />
      ))}
      <g className="scene-rise">
        <path d="M150 98q10 34 20 0z" fill={AMBER} className="scene-flame" />
        <path d="M160 22c17 14 22 34 18 60l-6 14h-24l-6-14c-4-26 1-46 18-60z" fill={PANEL} stroke={AMBER} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="160" cy="58" r="7.5" fill="color-mix(in srgb, var(--color-sky) 20%, transparent)" stroke={SKY} strokeWidth="2" />
        <path d="M142 74l-14 14 2 14 14-10M178 74l14 14-2 14-14-10" fill={PANEL} stroke={AMBER} strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      <g className="scene-pop" style={after(1.1)}>
        <rect x="222" y="54" width="62" height="26" rx="13" fill="var(--color-panel)" stroke="var(--color-good)" strokeOpacity="0.6" />
        <circle cx="236" cy="67" r="3.5" fill="var(--color-good)" />
        <text x="246" y="71" fill="var(--color-good)" className="font-mono text-[11px] font-bold">
          LIVE
        </text>
      </g>
    </>
  );
}

const scenes: Record<ProcessStepId, () => React.ReactNode> = { idea: Idea, design: Design, build: Build, test: Test, launch: Launch };

/** The small drawing for one step. Decorative: the text beside it says the same. Remount it to replay. */
export function ProcessScene({ step }: { step: ProcessStepId }) {
  const Scene = scenes[step];
  return (
    <svg viewBox="0 0 320 148" className="h-auto w-full" aria-hidden="true" focusable="false">
      <Scene />
    </svg>
  );
}
