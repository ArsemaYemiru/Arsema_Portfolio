"use client";

import { useRef, useState } from "react";
import { api, formatBytes, useApi } from "@/lib/admin-api";
import { LOGO_ACCEPT, LOGO_EVENT, LOGO_MAX_BYTES, logoSrc, prepareLogo } from "@/lib/logo";
import type { LogoMeta } from "@/lib/types";
import { contact } from "@/data/site";
import { MoonIcon, SunIcon, UploadIcon } from "@/components/ui/icons";
import { LogoTile } from "@/components/ui/logo";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Button, Card, ErrorBlock, Spinner } from "./ui";

type SavedLogo = NonNullable<LogoMeta> & { mimeType: string; size: number };

/** A logo picked but not saved yet. `blob` is null for the original, which is stored in the site itself. */
type Pick = { id: string; label: string; url: string | null; blob: Blob | null };

const mark = (shape: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#9a4b06"/><g fill="none" stroke="#fff6ea" stroke-width="4.5" stroke-linejoin="round">${shape}</g></svg>`;

const starters = [
  { id: "circle", label: "Circle mark", svg: mark('<circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="6" fill="#fff6ea" stroke="none"/>') },
  { id: "triangle", label: "Triangle mark", svg: mark('<path d="M32 15 50 47H14z"/><circle cx="32" cy="37.5" r="4" fill="#fff6ea" stroke="none"/>') },
];

const typeName = (mime: string) => (mime === "image/svg+xml" ? "SVG" : mime === "image/webp" ? "WebP" : mime === "image/jpeg" ? "JPEG" : "PNG");

export const cardLabel = "text-xs font-semibold tracking-wide text-text-2 uppercase";

export function LogoCard() {
  const toast = useToast();
  const { data, setData, error: loadError, reload } = useApi<{ logo: SavedLogo | null }>("/admin/logo");
  const [pick, setPick] = useState<Pick | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (loadError) return <ErrorBlock message={loadError} onRetry={reload} />;

  const saved = data?.logo ?? null;
  const url = pick ? pick.url : saved && logoSrc(saved);
  const badge = pick ? pick.label : saved ? `${typeName(saved.mimeType)} · ${formatBytes(saved.size)}` : "PNG · Original";
  const selected = pick?.id ?? (data && !saved ? "original" : null);

  async function choose(file: Blob | undefined, id = "file") {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setError(null);
    if (!LOGO_ACCEPT.includes(file.type)) return setError("Use an SVG, PNG or WebP image.");
    if (file.size > LOGO_MAX_BYTES) return setError("That image is larger than 2 MB.");
    try {
      const { blob, url } = await prepareLogo(file);
      setPick({ id, label: `${typeName(file.type)} · ${formatBytes(file.size)}`, url, blob });
    } catch (e) {
      setError(e instanceof Error ? e.message : "That image can't be read");
    }
  }

  function chooseOriginal() {
    setError(null);
    setPick(saved ? { id: "original", label: "PNG · Original", url: null, blob: null } : null);
  }

  async function save() {
    if (!pick) return;
    setSaving(true);
    setError(null);
    try {
      let logo: SavedLogo | null = null;
      if (pick.blob) {
        const form = new FormData();
        form.append("file", pick.blob, "logo.png");
        logo = await api<SavedLogo>("/admin/logo", { method: "PUT", body: form });
      } else await api("/admin/logo", { method: "DELETE" });
      setData({ logo });
      setPick(null);
      window.dispatchEvent(new CustomEvent<LogoMeta>(LOGO_EVENT, { detail: logo }));
      toast("Logo saved — the site is updated");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the logo");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold">Brand logo</h2>
          <p className="mt-1 max-w-[17rem] text-sm text-text-2">Shown in the site header, dashboard, sign-in screen and browser tab.</p>
        </div>
        <span className="shrink-0 rounded-full bg-amber/10 px-3 py-1 font-mono text-xs text-text-2">{data ? badge : "…"}</span>
      </div>

      <h3 className={cn(cardLabel, "mt-6")}>Live preview</h3>
      {/* Fixed colours: each tile shows its own theme, whichever one the dashboard is using. */}
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <Preview name="Light" icon={<SunIcon className="size-4" />} url={url} ready={!!data} className="border-black/15 bg-[#faf8f4] text-[#1c1a17]" />
        <Preview name="Dark" icon={<MoonIcon className="size-4" />} url={url} ready={!!data} className="border-white/15 bg-[#121316] text-[#f5f5f5]" />
      </div>

      <h3 className={cn(cardLabel, "mt-6")}>Upload new mark</h3>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void choose(e.dataTransfer.files[0]);
        }}
        className={cn(
          "mt-2 flex cursor-pointer items-center gap-4 rounded-[12px] border border-dashed p-5 transition-colors focus-within:border-amber",
          dragging ? "border-amber bg-amber/15" : "border-amber/40 bg-amber/[0.06] hover:border-amber",
        )}
      >
        <input ref={inputRef} type="file" accept={LOGO_ACCEPT.join(",")} className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong bg-card text-amber">
          <UploadIcon className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">Drop an image here, or click to browse</span>
          <span className="mt-1 block font-mono text-xs text-text-2">SVG, PNG, WebP · Max 2 MB · 256×256px</span>
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      )}

      <div className="mt-6 mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-2">Or try a starter mark:</p>
        <div className="flex gap-2">
          <Starter label="Original AY logo" selected={selected === "original"} onClick={chooseOriginal}>
            <LogoTile src={null} className="size-6 rounded-[6px]" />
          </Starter>
          {starters.map((s) => (
            <Starter key={s.id} label={s.label} selected={selected === s.id} onClick={() => choose(new Blob([s.svg], { type: "image/svg+xml" }), s.id)}>
              <LogoTile src={`data:image/svg+xml,${encodeURIComponent(s.svg)}`} className="size-6 rounded-[6px]" />
            </Starter>
          ))}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
        <Button
          disabled={(!pick && !error) || saving}
          onClick={() => {
            setPick(null);
            setError(null);
          }}
        >
          Reset
        </Button>
        <Button variant="primary" disabled={!pick || saving} onClick={save}>
          {saving && <Spinner />} Save logo
        </Button>
      </div>
    </Card>
  );
}

function Preview({ name, icon, url, ready, className }: { name: string; icon: React.ReactNode; url: string | null; ready: boolean; className: string }) {
  return (
    <div className={cn("rounded-[12px] border p-4", className)}>
      <div className="flex items-center justify-between text-xs font-semibold">
        {name}
        {icon}
      </div>
      <div className="flex min-h-20 items-center justify-center gap-2.5">
        {ready && <LogoTile src={url} className="size-8 rounded-[8px]" />}
        <span className="font-display text-sm font-semibold whitespace-nowrap">{contact.name}</span>
      </div>
    </div>
  );
}

function Starter({ label, selected, onClick, children }: { label: string; selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      className={cn("grid size-10 place-items-center rounded-[8px] border transition-colors", selected ? "border-amber bg-amber/10" : "border-line-strong bg-recess hover:border-amber/60")}
    >
      {children}
    </button>
  );
}
