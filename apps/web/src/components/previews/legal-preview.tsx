import { SampleDataBadge } from "./scaled-frame";

/** Legal case management: formal serif typography, navy with oxblood and brass. */
const docket = [
  { no: "CV-2026-0148", title: "Commercial lease dispute", status: "Discovery", date: "Hearing · 14 Apr", active: true },
  { no: "CV-2026-0151", title: "Employment contract claim", status: "Filed", date: "Response due · 09 Apr" },
  { no: "CR-2026-0063", title: "Property title review", status: "Intake", date: "Assigned today" },
  { no: "CV-2026-0122", title: "Supplier payment recovery", status: "Hearing", date: "Court · 02 Apr" },
  { no: "CV-2025-0874", title: "Partnership dissolution", status: "Closed", date: "Archived" },
];
const statusCls: Record<string, string> = {
  Intake: "border-[#8C94A8]/40 text-[#B7BDCC]",
  Filed: "border-[#7BA4D9]/40 text-[#9CC0EE]",
  Discovery: "border-[#C9A45C]/50 text-[#E2C27F]",
  Hearing: "border-[#C2546A]/50 text-[#E5899A]",
  Closed: "border-[#5F6B85]/40 text-[#7D879C]",
};
const stages = ["Intake", "Filed", "Discovery", "Hearing", "Closed"];
const docs = [
  ["Statement of claim", "PDF", "12 Mar"],
  ["Lease agreement (signed)", "PDF", "08 Mar"],
  ["Evidence index", "XLSX", "21 Mar"],
];

export function LegalPreview() {
  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#0E1424] font-[system-ui] text-[#E8E3D8]">
      {/* docket */}
      <aside className="flex w-[232px] shrink-0 flex-col border-r border-[#222B42] bg-[#0B1020]">
        <div className="border-b border-[#222B42] px-3 py-3">
          <div className="flex items-center gap-1.5 font-[Georgia,serif] text-[13px] font-bold tracking-wide">
            <span className="text-[#C9A45C]">§</span> Case Docket
          </div>
          <div className="mt-2 h-[22px] rounded-[4px] border border-[#222B42] bg-[#121A2E] px-2 text-[8.5px] leading-[22px] text-[#6F7990]">Search cases, clients…</div>
          <div className="mt-2 flex gap-1 text-[7.5px]">
            {["All 48", "Mine 12", "Hearings 5"].map((f, i) => (
              <span key={f} className={`rounded-[3px] px-1.5 py-[2px] ${i === 0 ? "bg-[#C9A45C] font-semibold text-[#14110A]" : "bg-[#151D33] text-[#8C94A8]"}`}>
                {f}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          {docket.map((c) => (
            <div key={c.no} className={`border-b border-[#1A2238] px-3 py-2 ${c.active ? "border-l-2 border-l-[#C9A45C] bg-[#16203A]" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8px] text-[#8C94A8]">{c.no}</span>
                <span className={`rounded-[2px] border px-1 text-[7px] tracking-[0.06em] uppercase ${statusCls[c.status]}`}>{c.status}</span>
              </div>
              <div className="mt-0.5 font-[Georgia,serif] text-[10.5px]">{c.title}</div>
              <div className="text-[7.5px] text-[#6F7990]">{c.date}</div>
            </div>
          ))}
        </div>
      </aside>

      {/* case detail */}
      <main className="flex min-w-0 flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-[8.5px] tracking-[0.1em] text-[#C9A45C]">CV-2026-0148 · CIVIL</div>
            <div className="mt-0.5 font-[Georgia,serif] text-[19px] leading-tight font-bold">Commercial lease dispute</div>
            <div className="text-[8.5px] text-[#8C94A8]">Opened 04 Mar 2026 · Commercial division</div>
          </div>
          <div className="rounded-[4px] border border-[#7A2E3E] bg-[#5A1F2C]/60 px-2 py-1 text-right">
            <div className="text-[7px] tracking-[0.1em] text-[#E5899A] uppercase">Next hearing</div>
            <div className="font-[Georgia,serif] text-[11px] font-bold">14 April</div>
          </div>
        </div>

        {/* status tracker */}
        <div className="mt-3 flex items-center">
          {stages.map((s, i) => {
            const done = i < 2;
            const current = i === 2;
            return (
              <div key={s} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid size-[14px] place-items-center rounded-full border text-[7px] ${done ? "border-[#C9A45C] bg-[#C9A45C] text-[#14110A]" : current ? "border-[#C9A45C] text-[#C9A45C] ring-2 ring-[#C9A45C]/25" : "border-[#3A4560] text-[#3A4560]"}`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className={`mt-1 text-[7.5px] ${current ? "font-semibold text-[#E2C27F]" : "text-[#6F7990]"}`}>{s}</span>
                </div>
                {i < stages.length - 1 && <div className={`mx-1 mb-3 h-px flex-1 ${done ? "bg-[#C9A45C]" : "bg-[#2A3450]"}`} />}
              </div>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-[5px] border border-[#222B42] bg-[#121A2E] p-2.5">
            <div className="text-[7.5px] tracking-[0.12em] text-[#8C94A8] uppercase">Client record</div>
            <div className="mt-1 font-[Georgia,serif] text-[11px] font-bold">Client C-118</div>
            <div className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[8.5px]">
              <span className="text-[#6F7990]">Type</span>
              <span>Corporate · Tenant</span>
              <span className="text-[#6F7990]">Contact</span>
              <span>+251 9•• ••• •12</span>
              <span className="text-[#6F7990]">Matters</span>
              <span>3 open · 1 closed</span>
            </div>
          </div>
          <div className="rounded-[5px] border border-[#222B42] bg-[#121A2E] p-2.5">
            <div className="text-[7.5px] tracking-[0.12em] text-[#8C94A8] uppercase">Case assignment</div>
            {[
              ["MG", "Lead counsel", "#C9A45C"],
              ["RT", "Associate", "#7BA4D9"],
              ["HB", "Paralegal", "#8C94A8"],
            ].map(([ini, role, c]) => (
              <div key={ini} className="mt-1.5 flex items-center gap-2 text-[8.5px]">
                <span className="grid size-[18px] place-items-center rounded-full border text-[7.5px] font-bold" style={{ borderColor: c, color: c }}>
                  {ini}
                </span>
                {role}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2 min-h-0 flex-1 rounded-[5px] border border-[#222B42] bg-[#121A2E] p-2.5">
          <div className="flex items-center justify-between">
            <div className="text-[7.5px] tracking-[0.12em] text-[#8C94A8] uppercase">Case documents</div>
            <span className="text-[8px] text-[#C9A45C]">+ Upload</span>
          </div>
          {docs.map(([n, t, d]) => (
            <div key={n} className="mt-1.5 flex items-center gap-2 border-b border-[#1A2238] pb-1.5 text-[9px] last:border-0">
              <span className={`rounded-[2px] px-1 font-mono text-[7px] font-bold ${t === "PDF" ? "bg-[#5A1F2C] text-[#E5899A]" : "bg-[#1E3A2E] text-[#8FD3A8]"}`}>{t}</span>
              <span className="flex-1 font-[Georgia,serif]">{n}</span>
              <span className="font-mono text-[8px] text-[#6F7990]">{d}</span>
            </div>
          ))}
        </div>
      </main>
      <SampleDataBadge />
    </div>
  );
}
