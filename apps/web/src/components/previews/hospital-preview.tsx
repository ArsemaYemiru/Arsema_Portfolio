import { SampleDataBadge } from "./scaled-frame";

/** Clinical workflow: bright, calm, color-coded triage acuity. */
type Acuity = 2 | 3 | 4;
const acuity: Record<Acuity, { label: string; cls: string }> = {
  2: { label: "ESI 2", cls: "bg-[#FDE8E8] text-[#C0262D] border-[#F7C4C6]" },
  3: { label: "ESI 3", cls: "bg-[#FFF4DB] text-[#A35F00] border-[#F7DFA8]" },
  4: { label: "ESI 4", cls: "bg-[#E3F6EC] text-[#17784A] border-[#BDE6CF]" },
};
const columns: { title: string; patients: { mrn: string; ini: string; meta: string; level?: Acuity; wait: string; active?: boolean }[] }[] = [
  {
    title: "Registered",
    patients: [
      { mrn: "P-0142", ini: "HT", meta: "34 · F", wait: "4m" },
      { mrn: "P-0143", ini: "DK", meta: "61 · M", wait: "2m" },
    ],
  },
  {
    title: "Triage",
    patients: [
      { mrn: "P-0139", ini: "SA", meta: "27 · F", level: 3, wait: "11m", active: true },
      { mrn: "P-0140", ini: "YM", meta: "8 · M", level: 2, wait: "6m" },
    ],
  },
  {
    title: "Consultation",
    patients: [
      { mrn: "P-0131", ini: "BG", meta: "45 · M", level: 3, wait: "Dr. room 2" },
      { mrn: "P-0135", ini: "LW", meta: "52 · F", level: 4, wait: "Dr. room 4" },
    ],
  },
  {
    title: "Laboratory",
    patients: [{ mrn: "P-0128", ini: "TN", meta: "39 · F", level: 4, wait: "CBC · 20m" }],
  },
];

export function HospitalPreview() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F2F6F9] font-[system-ui] text-[#0F2537]">
      {/* top bar + department nav */}
      <div className="flex h-[38px] shrink-0 items-center gap-3 border-b border-[#DCE5EC] bg-white px-3">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
          <span className="grid size-[18px] place-items-center rounded-full bg-[#1565D8] text-[11px] text-white">+</span>
          Clinical Workspace
        </div>
        <div className="flex gap-1 text-[9px]">
          {["Reception", "Triage", "OPD", "Laboratory", "Admin"].map((d, i) => (
            <span key={d} className={`rounded-full px-2.5 py-[3px] ${i === 1 ? "bg-[#1565D8] font-semibold text-white" : "text-[#5B7184]"}`}>
              {d}
            </span>
          ))}
        </div>
        <span className="ml-auto rounded-full border border-[#DCE5EC] px-2 py-[2px] text-[8.5px] text-[#5B7184]">
          Role: <span className="font-semibold text-[#0F2537]">Triage Nurse</span>
        </span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_214px] gap-2.5 p-2.5">
        {/* patient flow board */}
        <div className="flex min-w-0 flex-col">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-bold">Patient flow · Today</div>
            <div className="flex items-center gap-2 text-[8.5px] text-[#5B7184]">
              <span className="rounded-[5px] bg-[#1565D8]/10 px-2 py-[3px] font-semibold text-[#1565D8]">+ Register patient</span>
            </div>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-4 gap-1.5">
            {columns.map((c) => (
              <div key={c.title} className="rounded-[8px] bg-[#E7EEF3] p-1.5">
                <div className="mb-1.5 flex items-center justify-between px-0.5 text-[8.5px] font-semibold text-[#3B5468] uppercase">
                  {c.title}
                  <span className="rounded-full bg-white px-1.5 text-[8px]">{c.patients.length}</span>
                </div>
                <div className="space-y-1.5">
                  {c.patients.map((p) => (
                    <div
                      key={p.mrn}
                      className={`rounded-[6px] border bg-white p-1.5 ${p.active ? "border-[#1565D8] shadow-[0_0_0_2px_rgba(21,101,216,0.15)]" : "border-transparent"}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="grid size-[18px] place-items-center rounded-full bg-[#DCE8F7] text-[7.5px] font-bold text-[#1565D8]">{p.ini}</span>
                        <div className="leading-tight">
                          <div className="font-mono text-[8.5px] font-semibold">{p.mrn}</div>
                          <div className="text-[7.5px] text-[#6B8294]">{p.meta}</div>
                        </div>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        {p.level ? (
                          <span className={`rounded-[3px] border px-1 text-[7px] font-bold ${acuity[p.level].cls}`}>{acuity[p.level].label}</span>
                        ) : (
                          <span className="text-[7px] text-[#94A7B6]">Awaiting triage</span>
                        )}
                        <span className="text-[7.5px] text-[#6B8294]">{p.wait}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* selected patient */}
        <div className="flex min-w-0 flex-col gap-2">
          <div className="rounded-[8px] border border-[#DCE5EC] bg-white p-2.5">
            <div className="flex items-center gap-2">
              <span className="grid size-[26px] place-items-center rounded-full bg-[#1565D8] text-[9px] font-bold text-white">SA</span>
              <div className="leading-tight">
                <div className="font-mono text-[10px] font-bold">P-0139</div>
                <div className="text-[8px] text-[#6B8294]">27 · F · Triage assessment</div>
              </div>
              <span className={`ml-auto rounded-[3px] border px-1 text-[7.5px] font-bold ${acuity[3].cls}`}>ESI 3</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {[
                ["BP", "128/82", ""],
                ["HR", "96", "bpm"],
                ["Temp", "37.9", "°C"],
                ["SpO₂", "97", "%"],
              ].map(([k, v, u]) => (
                <div key={k} className="rounded-[5px] bg-[#F2F6F9] px-2 py-1">
                  <div className="text-[7px] text-[#6B8294] uppercase">{k}</div>
                  <div className={`font-mono text-[11px] font-bold ${k === "Temp" ? "text-[#C0262D]" : ""}`}>
                    {v}
                    <span className="ml-0.5 text-[7px] font-normal text-[#6B8294]">{u}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 rounded-[5px] bg-[#1565D8] py-1 text-center text-[8.5px] font-semibold text-white">Send to consultation →</div>
          </div>

          <div className="min-h-0 flex-1 rounded-[8px] border border-[#DCE5EC] bg-white p-2.5">
            <div className="flex items-center justify-between text-[9.5px] font-bold">
              Lab requests <span className="text-[8px] font-normal text-[#1565D8]">Laboratory ›</span>
            </div>
            <div className="mt-1.5 space-y-1">
              {[
                ["Complete blood count", "Pending", "text-[#A35F00] bg-[#FFF4DB]"],
                ["Malaria RDT", "Resulted", "text-[#17784A] bg-[#E3F6EC]"],
              ].map(([t, s, c]) => (
                <div key={t} className="flex items-center justify-between text-[8.5px]">
                  {t}
                  <span className={`rounded-full px-1.5 text-[7.5px] font-semibold ${c}`}>{s}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 border-t border-[#E7EEF3] pt-1.5">
              <div className="grid grid-cols-[1fr_auto_auto] gap-x-2 gap-y-0.5 text-[8px]">
                <span className="text-[#6B8294]">Test</span>
                <span className="text-[#6B8294]">Result</span>
                <span className="text-[#6B8294]">Ref.</span>
                <span>WBC</span>
                <span className="font-mono font-semibold text-[#C0262D]">11.8 ↑</span>
                <span className="font-mono text-[#94A7B6]">4–11</span>
                <span>Hb</span>
                <span className="font-mono font-semibold">13.2</span>
                <span className="font-mono text-[#94A7B6]">12–16</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SampleDataBadge tone="light" />
    </div>
  );
}
