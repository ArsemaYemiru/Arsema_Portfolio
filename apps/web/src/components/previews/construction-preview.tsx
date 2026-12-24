import { SampleDataBadge } from "./scaled-frame";

/** Construction operations: site-first, hi-vis orange on concrete charcoal. */
const phases = [
  { name: "Foundation", start: 0, len: 22, done: 100 },
  { name: "Structure", start: 18, len: 34, done: 68 },
  { name: "MEP", start: 40, len: 32, done: 30 },
  { name: "Finishes", start: 64, len: 30, done: 0 },
];
const budget = [
  { k: "Materials", v: 46, c: "#FF8A3D" },
  { k: "Labour", v: 28, c: "#F4C95D" },
  { k: "Equipment", v: 16, c: "#8FA3B0" },
  { k: "Contingency", v: 10, c: "#4B5862" },
];
const inspections = [
  { item: "Rebar spacing · L3 slab", ok: true },
  { item: "Formwork alignment", ok: true },
  { item: "Concrete cover · column C4", ok: false },
];

function Rail() {
  const items = ["◧", "▤", "◷", "▦", "◎", "⚑"];
  return (
    <div className="flex w-[40px] shrink-0 flex-col items-center gap-2.5 border-r border-[#2A2621] bg-[#110F0C] py-3">
      <span className="mb-1 grid size-[22px] place-items-center rounded-[4px] bg-[#FF8A3D] text-[10px] font-black text-[#1A1008]">P</span>
      {items.map((s, i) => (
        <span key={i} className={`grid size-[24px] place-items-center rounded-[5px] text-[11px] ${i === 1 ? "bg-[#FF8A3D]/15 text-[#FF8A3D]" : "text-[#6E665C]"}`}>
          {s}
        </span>
      ))}
    </div>
  );
}

export function ConstructionPreview() {
  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#181512] font-[system-ui] text-[#EDE6DC]">
      <Rail />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* header */}
        <div className="flex h-[44px] shrink-0 items-center gap-3 border-b border-[#2A2621] px-3">
          <div>
            <div className="text-[8px] tracking-[0.14em] text-[#8B8277] uppercase">Project · PRJ-B12</div>
            <div className="text-[12.5px] font-bold">Mixed-use Block B — Site Operations</div>
          </div>
          <span className="rounded-[3px] border border-[#FF8A3D]/40 bg-[#FF8A3D]/10 px-1.5 py-[2px] text-[8px] font-semibold text-[#FF8A3D]">PHASE 3 · STRUCTURE</span>
          <div className="ml-auto flex items-center gap-2 text-[8.5px] text-[#8B8277]">
            <span>Overall</span>
            <div className="h-[5px] w-[80px] overflow-hidden rounded-full bg-[#2A2621]">
              <div className="h-full w-[54%] bg-[#FF8A3D]" />
            </div>
            <span className="font-mono text-[#EDE6DC]">54%</span>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_236px] gap-2 p-2.5">
          <div className="flex min-w-0 flex-col gap-2">
            {/* schedule */}
            <div className="rounded-[6px] border border-[#2A2621] bg-[#1E1A16] p-2.5">
              <div className="flex justify-between text-[9.5px] font-semibold">
                Schedule <span className="font-mono text-[8px] font-normal text-[#8B8277]">WK 01 ——— WK 40</span>
              </div>
              <div className="relative mt-2 space-y-1.5">
                <div className="absolute top-0 bottom-0 left-[calc(78px+(100%-78px)*0.52)] w-px bg-[#FF8A3D]" />
                {phases.map((p) => (
                  <div key={p.name} className="flex items-center gap-2 text-[8.5px]">
                    <span className="w-[70px] shrink-0 text-[#B5ACA0]">{p.name}</span>
                    <div className="relative h-[11px] flex-1 rounded-[2px] bg-[#25201B]">
                      <div
                        className="absolute top-0 h-full overflow-hidden rounded-[2px] border border-[#4A4136] bg-[#2E2822]"
                        style={{ left: `${p.start}%`, width: `${p.len}%` }}
                      >
                        <div className="h-full bg-[repeating-linear-gradient(135deg,#FF8A3D_0_4px,#E0712B_4px_8px)]" style={{ width: `${p.done}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* budget */}
              <div className="rounded-[6px] border border-[#2A2621] bg-[#1E1A16] p-2.5">
                <div className="flex justify-between text-[9.5px] font-semibold">
                  Budget allocation <span className="font-mono text-[8px] font-normal text-[#8B8277]">61% spent</span>
                </div>
                <div className="mt-2 flex h-[10px] overflow-hidden rounded-[2px]">
                  {budget.map((b) => (
                    <div key={b.k} style={{ width: `${b.v}%`, background: b.c }} />
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">
                  {budget.map((b) => (
                    <div key={b.k} className="flex items-center gap-1.5 text-[8px] text-[#B5ACA0]">
                      <span className="size-[6px] rounded-[1px]" style={{ background: b.c }} />
                      {b.k} <span className="ml-auto font-mono text-[#EDE6DC]">{b.v}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* contracts */}
              <div className="rounded-[6px] border border-[#2A2621] bg-[#1E1A16] p-2.5">
                <div className="text-[9.5px] font-semibold">Contracts</div>
                {[
                  ["CT-07 · Main works", "Active"],
                  ["CT-09 · MEP subcontract", "Review"],
                  ["CT-11 · Facade supply", "Draft"],
                ].map(([n, s]) => (
                  <div key={n} className="mt-1.5 flex items-center justify-between text-[8.5px]">
                    <span className="text-[#B5ACA0]">{n}</span>
                    <span className={`rounded-[2px] px-1 text-[7.5px] font-semibold ${s === "Active" ? "bg-[#7BC67E]/15 text-[#8FD992]" : s === "Review" ? "bg-[#FF8A3D]/15 text-[#FF8A3D]" : "bg-[#4B5862]/40 text-[#A6B2BA]"}`}>{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* daily log */}
            <div className="min-h-0 flex-1 rounded-[6px] border border-[#2A2621] bg-[#1E1A16] p-2.5">
              <div className="flex justify-between text-[9.5px] font-semibold">
                Daily site log <span className="font-mono text-[8px] font-normal text-[#8B8277]">Crew 46 · Clear · 24°C</span>
              </div>
              <div className="mt-2 flex gap-2">
                {["L3 slab pour", "Column C4", "Scaffold N"].map((t, i) => (
                  <div key={t} className="flex-1">
                    <div
                      className="h-[48px] rounded-[4px] border border-[#3A332B]"
                      style={{
                        background:
                          i === 0
                            ? "linear-gradient(160deg,#5B636B,#2F3438 60%,#8B7A64)"
                            : i === 1
                              ? "linear-gradient(200deg,#6F6659,#3B352E 55%,#2A2622)"
                              : "repeating-linear-gradient(90deg,#3A3F44 0 6px,#5A6066 6px 8px)",
                      }}
                    />
                    <div className="mt-1 text-[7.5px] text-[#8B8277]">📷 {t}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            {/* AI tender */}
            <div className="rounded-[6px] border border-[#FF8A3D]/30 bg-[#211A14] p-2.5">
              <div className="flex items-center justify-between text-[9.5px] font-semibold">
                <span>✦ AI tender processing</span>
                <span className="rounded-[2px] bg-[#FF8A3D] px-1 text-[7.5px] font-bold text-[#1A1008]">PARSED</span>
              </div>
              <div className="mt-2 rounded-[4px] bg-[#F3ECE1] p-2 font-[Georgia,serif] text-[7.5px] leading-[1.55] text-[#3A332B]">
                <div className="mb-1 font-bold">Tender Doc · Section 4</div>
                The contractor shall furnish a <mark className="bg-[#FFB27A] px-0.5">bid security of 2%</mark> of the tender price. Works shall be completed within <mark className="bg-[#FFB27A] px-0.5">18 months</mark>, with <mark className="bg-[#FFD88A] px-0.5">5% retention</mark> withheld until final acceptance.
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1">
                {[
                  ["Bid bond", "2%"],
                  ["Duration", "18 mo"],
                  ["Retention", "5%"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-[3px] border border-[#3A332B] px-1.5 py-1">
                    <div className="text-[7px] text-[#8B8277] uppercase">{k}</div>
                    <div className="font-mono text-[9.5px] text-[#FF8A3D]">{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* inspections */}
            <div className="min-h-0 flex-1 rounded-[6px] border border-[#2A2621] bg-[#1E1A16] p-2.5">
              <div className="flex justify-between text-[9.5px] font-semibold">
                Quality inspections <span className="font-mono text-[8px] font-normal text-[#8B8277]">2/3 pass</span>
              </div>
              {inspections.map((i) => (
                <div key={i.item} className="mt-1.5 flex items-center gap-2 rounded-[4px] bg-[#25201B] px-2 py-1.5 text-[8.5px]">
                  <span className={`grid size-[14px] place-items-center rounded-[3px] text-[8px] font-bold ${i.ok ? "bg-[#7BC67E]/20 text-[#8FD992]" : "bg-[#E5484D]/20 text-[#FF7A7E]"}`}>{i.ok ? "✓" : "!"}</span>
                  <span className="flex-1 text-[#D6CEC3]">{i.item}</span>
                  <span className="text-[7.5px] text-[#8B8277]">📷 2</span>
                </div>
              ))}
              <div className="mt-2 text-[7.5px] text-[#8B8277]">Audit log · 14 entries today</div>
            </div>
          </div>
        </div>
      </div>
      <SampleDataBadge />
    </div>
  );
}
