import { SampleDataBadge } from "./scaled-frame";

/** Enterprise inventory & accounting: dense, tabular, emerald on slate. */
const kpis = [
  { label: "Stock value", value: "ETB 2.41M", delta: "+3.2%", tone: "text-[#34D399]" },
  { label: "Active SKUs", value: "1,284", delta: "+18", tone: "text-[#34D399]" },
  { label: "Low stock", value: "17", delta: "reorder", tone: "text-[#FBBF24]" },
  { label: "Sales today", value: "ETB 86.2K", delta: "42 txns", tone: "text-[#94A3B8]" },
];
const movement = [
  [38, 12], [24, 20], [42, 16], [30, 28], [18, 22], [46, 14], [34, 30],
  [28, 18], [40, 24], [22, 12], [36, 26], [44, 20], [26, 30], [48, 18],
];
const rows = [
  { sku: "SKU-1021", item: "Cement 50kg", onHand: 820, reorder: 300, move: "+120", status: "OK" },
  { sku: "SKU-0877", item: "Rebar 12mm", onHand: 140, reorder: 200, move: "−60", status: "Low" },
  { sku: "SKU-1310", item: "PVC Conduit 20mm", onHand: 2_400, reorder: 800, move: "+400", status: "OK" },
  { sku: "SKU-0452", item: "Paint, white 20L", onHand: 36, reorder: 50, move: "−14", status: "Low" },
  { sku: "SKU-1188", item: "Tile adhesive", onHand: 510, reorder: 150, move: "+0", status: "OK" },
];
const suppliers = [
  { name: "Supplier A", lead: "4d", due: "ETB 64K" },
  { name: "Supplier B", lead: "9d", due: "ETB 12K" },
  { name: "Supplier C", lead: "2d", due: "—" },
];

export function InventoryPreview() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0E1316] font-[system-ui] text-[#E2E8F0]">
      {/* top bar with module tabs */}
      <div className="flex h-[36px] shrink-0 items-center gap-4 border-b border-[#1F2A30] bg-[#0B1013] px-3">
        <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em]">
          <span className="grid size-[18px] place-items-center rounded-[4px] bg-[#34D399] text-[9px] text-[#06281C]">▦</span>
          INVENTORY<span className="text-[#475569]">/OPS</span>
        </div>
        <div className="flex h-full items-stretch gap-0.5 text-[9.5px]">
          {["Inventory", "Sales", "Purchasing", "Accounting", "Reports"].map((t, i) => (
            <span key={t} className={`flex items-center px-2.5 ${i === 0 ? "border-b-2 border-[#34D399] font-semibold text-white" : "text-[#64748B]"}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="ml-auto rounded-[4px] border border-[#1F2A30] px-2 py-[3px] text-[8.5px] text-[#94A3B8]">Warehouse: Main ▾</div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2.5">
        {/* KPIs */}
        <div className="grid grid-cols-4 gap-2">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-[6px] border border-[#1F2A30] bg-[#111A1F] px-2.5 py-2">
              <div className="text-[8px] tracking-[0.1em] text-[#64748B] uppercase">{k.label}</div>
              <div className="mt-0.5 font-mono text-[14px] font-bold">{k.value}</div>
              <div className={`text-[8px] ${k.tone}`}>{k.delta}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_190px] gap-2">
          {/* movement chart */}
          <div className="rounded-[6px] border border-[#1F2A30] bg-[#111A1F] p-2.5">
            <div className="flex items-center justify-between text-[9.5px] font-semibold">
              Product movement · 14 days
              <span className="flex gap-2 text-[8px] font-normal text-[#94A3B8]">
                <span><span className="text-[#34D399]">■</span> In</span>
                <span><span className="text-[#F87171]">■</span> Out</span>
              </span>
            </div>
            <div className="relative mt-1.5 flex h-[86px] items-center gap-[5px]">
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#1F2A30]" />
              {movement.map(([inn, out], i) => (
                <div key={i} className="relative flex h-full flex-1 flex-col items-center justify-center">
                  <div className="w-full rounded-t-[2px] bg-[#34D399]/80" style={{ height: inn * 0.85 }} />
                  <div className="w-full rounded-b-[2px] bg-[#F87171]/70" style={{ height: out * 0.85 }} />
                </div>
              ))}
            </div>
          </div>

          {/* suppliers */}
          <div className="rounded-[6px] border border-[#1F2A30] bg-[#111A1F] p-2.5">
            <div className="text-[9.5px] font-semibold">Suppliers</div>
            <div className="mt-1.5 grid grid-cols-[1fr_auto_auto] gap-x-2 gap-y-1 text-[8.5px]">
              <span className="text-[#64748B]">Name</span>
              <span className="text-[#64748B]">Lead</span>
              <span className="text-right text-[#64748B]">Payable</span>
              {suppliers.map((s) => (
                <div key={s.name} className="contents">
                  <span>{s.name}</span>
                  <span className="font-mono text-[#94A3B8]">{s.lead}</span>
                  <span className="text-right font-mono">{s.due}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 rounded-[4px] bg-[#34D399]/10 px-2 py-1 text-[8px] text-[#6EE7B7]">PO-0318 awaiting receipt</div>
          </div>
        </div>

        {/* inventory table */}
        <div className="min-h-0 flex-1 overflow-hidden rounded-[6px] border border-[#1F2A30] bg-[#111A1F]">
          <div className="grid grid-cols-[70px_1fr_90px_60px_56px_50px] border-b border-[#1F2A30] px-2.5 py-1.5 text-[8px] tracking-[0.08em] text-[#64748B] uppercase">
            <span>SKU</span>
            <span>Item</span>
            <span>On hand</span>
            <span>Reorder</span>
            <span>Δ 24h</span>
            <span>Status</span>
          </div>
          {rows.map((r) => {
            const low = r.status === "Low";
            const pct = Math.min(100, (r.onHand / (r.reorder * 3)) * 100);
            return (
              <div key={r.sku} className="grid grid-cols-[70px_1fr_90px_60px_56px_50px] items-center border-b border-[#16222A] px-2.5 py-[5px] text-[9px] last:border-0">
                <span className="font-mono text-[#94A3B8]">{r.sku}</span>
                <span>{r.item}</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-[34px] font-mono">{r.onHand.toLocaleString("en-US")}</span>
                  <span className="h-[3px] w-[44px] overflow-hidden rounded-full bg-[#1F2A30]">
                    <span className={`block h-full ${low ? "bg-[#FBBF24]" : "bg-[#34D399]"}`} style={{ width: `${pct}%` }} />
                  </span>
                </span>
                <span className="font-mono text-[#64748B]">{r.reorder}</span>
                <span className={`font-mono ${r.move.startsWith("−") ? "text-[#F87171]" : "text-[#34D399]"}`}>{r.move}</span>
                <span className={`w-fit rounded-[3px] px-1.5 text-[8px] font-semibold ${low ? "bg-[#FBBF24]/15 text-[#FBBF24]" : "bg-[#34D399]/12 text-[#34D399]"}`}>{r.status}</span>
              </div>
            );
          })}
        </div>

        {/* ledger strip */}
        <div className="flex items-center gap-4 rounded-[6px] border border-[#1F2A30] bg-[#0B1013] px-2.5 py-1.5 font-mono text-[8.5px]">
          <span className="text-[#64748B]">LEDGER · MTD</span>
          <span>Debit <span className="text-white">412,300</span></span>
          <span>Credit <span className="text-white">398,950</span></span>
          <span>Net <span className="text-[#34D399]">+13,350</span></span>
          <span className="ml-auto text-[#64748B]">Synced via REST</span>
        </div>
      </div>
      <SampleDataBadge />
    </div>
  );
}
