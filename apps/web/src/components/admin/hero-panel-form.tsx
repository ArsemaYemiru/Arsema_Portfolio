"use client";

import { useRef, useState } from "react";
import { api, formatBytes } from "@/lib/admin-api";
import type { HeroPanel, PortraitMeta } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Button, Card, ConfirmButton, Field, Spinner, Toggle, inputClass } from "./ui";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

type Photo = NonNullable<PortraitMeta> & { size: number };

function describe(panel: HeroPanel, hasPhoto: boolean) {
  const photo = panel.showPhoto && hasPhoto;
  if (photo && panel.showGithubActivity) return "Hero shows your photo. GitHub activity appears as a band just above “Selected Projects”.";
  if (photo) return "Hero shows your photo.";
  if (panel.showGithubActivity) return "Hero shows your GitHub activity.";
  return "Hero shows only the three stats.";
}

/** Chooses what the hero's right-hand panel shows, and manages the photo. */
export function HeroPanelForm({ initialPanel, initialPortrait }: { initialPanel: HeroPanel; initialPortrait: Photo | null }) {
  const toast = useToast();
  const [panel, setPanel] = useState(initialPanel);
  const [portrait, setPortrait] = useState(initialPortrait);
  const [alt, setAlt] = useState(initialPortrait?.alt ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function savePanel(next: HeroPanel) {
    const previous = panel;
    setPanel(next);
    setSaving(true);
    try {
      await api("/admin/content/heroPanel", { method: "PUT", json: next });
      toast("Saved — the site is updated");
    } catch (e) {
      setPanel(previous);
      toast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!ACCEPT.includes(file.type)) return toast("Use a JPEG, PNG or WebP image", "error");
    if (file.size > MAX_BYTES) return toast("That image is larger than 5 MB", "error");
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const saved = await api<Photo>("/admin/portrait", { method: "PUT", body: form });
      setPortrait(saved);
      setAlt(saved.alt);
      toast(portrait ? "Photo replaced" : "Photo uploaded — turn it on below to show it");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function saveAlt(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/admin/portrait", { method: "PATCH", json: { alt } });
      toast("Description saved");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed", "error");
    }
  }

  async function remove() {
    try {
      await api("/admin/portrait", { method: "DELETE" });
      setPortrait(null);
      setPanel((p) => ({ ...p, showPhoto: false }));
      toast("Photo removed");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't remove the photo", "error");
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="grid gap-6">
        <div>
          <h2 className="font-display text-lg font-bold">Hero panel</h2>
          <p className="mt-1 text-sm text-text-2">What sits next to your name at the top of the site.</p>
        </div>

        <div className="grid gap-4 rounded-[12px] border border-line bg-recess/60 p-4">
          <Toggle checked={panel.showGithubActivity} onChange={(v) => savePanel({ ...panel, showGithubActivity: v })} label="Show GitHub activity" />
          <div className={cn(!portrait && "pointer-events-none opacity-50")} aria-disabled={!portrait || undefined}>
            <Toggle checked={panel.showPhoto && !!portrait} onChange={(v) => portrait && savePanel({ ...panel, showPhoto: v })} label="Show my photo" />
          </div>
          {!portrait && <p className="-mt-2 pl-[46px] text-xs text-text-3">Upload a photo below to turn this on.</p>}
          <p className="flex items-center gap-2 border-t border-line pt-3 text-sm text-text">
            {saving && <Spinner className="size-3" />}
            {describe(panel, !!portrait)}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void upload(e.dataTransfer.files[0]);
            }}
            className={cn(
              "relative grid aspect-[4/5] cursor-pointer place-items-center overflow-hidden rounded-[12px] border border-dashed text-center transition-colors",
              dragging ? "border-amber bg-amber/[0.05]" : "border-line-strong bg-recess hover:border-amber/50",
            )}
          >
            <input ref={inputRef} type="file" accept={ACCEPT.join(",")} className="sr-only" onChange={(e) => upload(e.target.files?.[0])} aria-label={portrait ? "Replace photo" : "Upload photo"} />
            {portrait ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin preview of the uploaded file
              <img src={`/backend/portrait?v=${encodeURIComponent(portrait.updatedAt)}`} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <span className="px-4 text-sm text-text-3">{uploading ? "Uploading…" : "Drop a photo here, or click to choose"}</span>
            )}
            {uploading && portrait && (
              <span className="absolute inset-0 grid place-items-center bg-black/60">
                <Spinner />
              </span>
            )}
          </label>

          <div className="grid content-start gap-4">
            <p className="text-sm text-text-2">
              JPEG, PNG or WebP, up to 5 MB. A portrait (taller than wide) works best; it&apos;s cropped to fill the panel.
              {portrait && ` Current file: ${formatBytes(portrait.size)}.`}
            </p>
            {portrait && (
              <>
                <form onSubmit={saveAlt} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Field label="Description for screen readers" className="flex-1">
                    {(id) => <input id={id} value={alt} minLength={2} maxLength={160} required onChange={(e) => setAlt(e.target.value)} className={inputClass} />}
                  </Field>
                  <Button type="submit">Save</Button>
                </form>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
                    Replace photo
                  </Button>
                  <ConfirmButton size="md" onConfirm={remove}>
                    Remove photo
                  </ConfirmButton>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
