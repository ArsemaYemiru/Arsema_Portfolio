import { SampleDataBadge } from "./scaled-frame";

/** Corporate commerce CMS: light, editorial, catalog-first. */
const nav = [
  { label: "Overview" },
  { label: "Products", active: true },
  { label: "Categories" },
  { label: "Quotations", badge: 6 },
  { label: "Company news" },
  { label: "Projects" },
  { label: "Settings" },
];
const categories = [
  ["All", 148],
  ["Industrial", 42],
  ["Electrical", 36],
  ["Building", 51],
  ["Safety", 19],
] as const;
const products = [
  { name: "Steel Pipe Fitting", cat: "Industrial", status: "Published", shape: "pipe" },
  { name: "Cable Tray System", cat: "Electrical", status: "Published", shape: "tray" },
  { name: "Roofing Panel", cat: "Building", status: "Draft", shape: "panel" },
  { name: "Safety Helmet", cat: "Safety", status: "Published", shape: "helmet" },
] as const;
const quotes = [
  { id: "Q-1042", org: "AB", items: 4, status: "New", color: "bg-[#E8F0FF] text-[#2F5BD3]" },
  { id: "Q-1041", org: "MT", items: 2, status: "In review", color: "bg-[#FFF3DC] text-[#B4700B]" },
  { id: "Q-1039", org: "SE", items: 7, status: "Sent", color: "bg-[#E4F5EC] text-[#1F7A4C]" },
];

function ProductArt({ shape }: { shape: (typeof products)[number]["shape"] }) {
  return (
    <div className="relative h-[66px] overflow-hidden rounded-[6px] bg-gradient-to-br from-[#EDE7DD] to-[#DCD3C4]">
      {shape === "pipe" && (
        <>
          <div className="absolute top-[22px] left-[14px] h-[20px] w-[70px] rounded-full bg-gradient-to-b from-[#9BA3AE] to-[#5C6570]" />
          <div className="absolute top-[18px] left-[78px] size-[28px] rounded-full border-[6px] border-[#6E7782]" />
        </>
      )}
      {shape === "tray" && (
        <div className="absolute inset-x-[16px] top-[22px] h-[24px] border-x-[3px] border-b-[3px] border-[#5F6B7A] [background:repeating-linear-gradient(90deg,transparent_0_9px,#5F6B7A_9px_11px)]" />
      )}
      {shape === "panel" && (
        <div className="absolute inset-x-[12px] top-[16px] h-[34px] -skew-x-12 [background:repeating-linear-gradient(90deg,#7C8A99_0_6px,#A9B4C0_6px_12px)]" />
      )}
      {shape === "helmet" && (
        <>
          <div className="absolute top-[14px] left-1/2 h-[30px] w-[48px] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-[#F7B733] to-[#E0901C]" />
          <div className="absolute top-[42px] left-1/2 h-[5px] w-[60px] -translate-x-1/2 rounded-full bg-[#C67A12]" />
        </>
      )}
    </div>
  );
}

export function KayonPreview() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F6F3EE] font-[system-ui] text-[#1B2433]">
      {/* browser chrome */}
      <div className="flex h-[30px] shrink-0 items-center gap-3 border-b border-[#E3DDD2] bg-[#ECE7DF] px-3">
        <div className="flex gap-1.5">
          <span className="size-[8px] rounded-full bg-[#D9CFC1]" />
          <span className="size-[8px] rounded-full bg-[#D9CFC1]" />
          <span className="size-[8px] rounded-full bg-[#D9CFC1]" />
        </div>
        <div className="mx-auto flex h-[18px] w-[300px] items-center justify-center rounded-[5px] bg-white/80 text-[9.5px] text-[#6B7280]">
          <span className="mr-1 text-[#1F7A4C]">●</span> kayontrading.com/admin/products
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* sidebar */}
        <aside className="flex w-[148px] shrink-0 flex-col bg-[#14213D] px-3 py-3.5 text-white">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid size-[22px] place-items-center rounded-[5px] bg-[#F5A623] text-[10px] font-black text-[#14213D]">K</span>
            <div className="leading-tight">
              <div className="text-[10.5px] font-bold tracking-[0.12em]">KAYON</div>
              <div className="text-[7.5px] tracking-[0.2em] text-white/50">TRADING · ADMIN</div>
            </div>
          </div>
          <nav className="space-y-0.5">
            {nav.map((n) => (
              <div
                key={n.label}
                className={`flex items-center justify-between rounded-[5px] px-2 py-[5px] text-[10px] ${n.active ? "bg-white/12 font-semibold text-white" : "text-white/60"}`}
              >
                {n.label}
                {"badge" in n && n.badge && <span className="rounded-full bg-[#F5A623] px-1.5 text-[8px] font-bold text-[#14213D]">{n.badge}</span>}
              </div>
            ))}
          </nav>
          <div className="mt-auto rounded-[6px] border border-white/10 p-2 text-[8.5px] text-white/50">
            Public site <span className="float-right text-[#7EE2A8]">● Live</span>
          </div>
        </aside>

        {/* main */}
        <main className="min-w-0 flex-1 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[8.5px] tracking-[0.14em] text-[#8A8F98] uppercase">Catalog</div>
              <div className="font-[Georgia,serif] text-[18px] font-bold tracking-tight">Product catalog</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-[24px] w-[120px] rounded-[6px] border border-[#E3DDD2] bg-white px-2 text-[9px] leading-[24px] text-[#9AA0A8]">Search products…</div>
              <div className="h-[24px] rounded-[6px] bg-[#14213D] px-2.5 text-[9px] leading-[24px] font-semibold text-white">+ Add product</div>
            </div>
          </div>

          <div className="mt-3 flex gap-1.5">
            {categories.map(([c, n], i) => (
              <span key={c} className={`rounded-full border px-2.5 py-[3px] text-[9px] ${i === 0 ? "border-[#14213D] bg-[#14213D] text-white" : "border-[#E0D9CD] bg-white text-[#4B5563]"}`}>
                {c} <span className="opacity-60">{n}</span>
              </span>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2">
            {products.map((p) => (
              <div key={p.name} className="rounded-[8px] border border-[#E6E0D6] bg-white p-1.5">
                <ProductArt shape={p.shape} />
                <div className="mt-1.5 truncate text-[9.5px] font-semibold">{p.name}</div>
                <div className="mt-0.5 flex items-center justify-between text-[8px] text-[#8A8F98]">
                  {p.cat}
                  <span className={`whitespace-nowrap ${p.status === "Draft" ? "text-[#B4700B]" : "text-[#1F7A4C]"}`}>● {p.status}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-[8px] border border-[#E6E0D6] bg-white p-2.5">
            <div className="flex items-center justify-between text-[9.5px] font-semibold">
              Product details <span className="text-[8px] font-normal text-[#8A8F98]">Steel Pipe Fitting · editing</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                ["Category", "Industrial"],
                ["Images", "4 uploaded"],
                ["Spec sheet", "PDF · 1"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-[5px] bg-[#F6F3EE] px-2 py-1.5">
                  <div className="text-[7.5px] text-[#8A8F98] uppercase">{k}</div>
                  <div className="text-[9.5px] font-medium">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* right column */}
        <aside className="w-[178px] shrink-0 border-l border-[#E3DDD2] bg-[#FBF9F5] px-3 py-3.5">
          <div className="flex items-center justify-between text-[10px] font-semibold">
            Quotation requests <span className="text-[8px] font-normal text-[#2F5BD3]">View all</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {quotes.map((q) => (
              <div key={q.id} className="flex items-center gap-2 rounded-[6px] border border-[#ECE6DC] bg-white p-1.5">
                <span className="grid size-[20px] place-items-center rounded-full bg-[#14213D]/8 text-[8px] font-bold text-[#14213D]">{q.org}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-semibold">#{q.id}</div>
                  <div className="text-[7.5px] text-[#8A8F98]">{q.items} line items</div>
                </div>
                <span className={`rounded-full px-1.5 py-[1px] text-[7.5px] font-semibold ${q.color}`}>{q.status}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 text-[10px] font-semibold">Company updates</div>
          <div className="mt-1.5 overflow-hidden rounded-[6px] border border-[#ECE6DC] bg-white">
            <div className="h-[44px] bg-[linear-gradient(135deg,#14213D_0%,#26385F_60%,#F5A623_160%)]" />
            <div className="p-1.5">
              <div className="text-[8.5px] font-semibold">New warehouse partnership</div>
              <div className="text-[7.5px] text-[#8A8F98]">Draft · scheduled</div>
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between rounded-[6px] border border-dashed border-[#D9D1C3] px-2 py-1.5 text-[8px] text-[#8A8F98]">
            Completed projects <span className="font-semibold text-[#1B2433]">12</span>
          </div>
        </aside>
      </div>
      <SampleDataBadge tone="light" />
    </div>
  );
}
