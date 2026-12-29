"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/admin-api";
import type { ProjectImage } from "@/lib/types";
import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

// Mirrors the API's limits (apps/api/src/github/project-images.service.ts).
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 12;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

type Pending = { key: string; file: File; url: string };

/**
 * A project's pictures while its dialog is open. Additions and removals are staged
 * and only reach the server in `commit`, so Cancel really cancels.
 */
export function useProjectImages(initial: ProjectImage[]) {
  const [saved, setSaved] = useState(initial);
  const [removed, setRemoved] = useState<string[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  // Shown in the field: a toast would sit underneath the modal.
  const [problems, setProblems] = useState<string[]>([]);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const kept = saved.filter((i) => !removed.includes(i.id));

  function add(files: Iterable<File>) {
    const next: Pending[] = [];
    const rejected: string[] = [];
    for (const file of files) {
      if (!ACCEPT.includes(file.type)) rejected.push(`${file.name}: use a JPEG, PNG or WebP image`);
      else if (file.size > MAX_BYTES) rejected.push(`${file.name} is larger than 5 MB`);
      else if (kept.length + pending.length + next.length >= MAX_IMAGES) {
        rejected.push(`A project can have up to ${MAX_IMAGES} pictures`);
        break;
      } else {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        next.push({ key: url, file, url });
      }
    }
    setProblems(rejected);
    if (next.length) setPending((p) => [...p, ...next]);
  }

  /** Sends the staged changes. State follows each request, so retrying after a failure never repeats one. */
  async function commit(projectId: string) {
    for (const id of removed) {
      await api(`/admin/repos/${projectId}/images/${id}`, { method: "DELETE" });
      setSaved((s) => s.filter((i) => i.id !== id));
      setRemoved((r) => r.filter((x) => x !== id));
    }
    for (const item of pending) {
      const form = new FormData();
      form.append("file", item.file);
      const image = await api<ProjectImage>(`/admin/repos/${projectId}/images`, { method: "POST", body: form });
      setSaved((s) => [...s, image]);
      setPending((p) => p.filter((x) => x.key !== item.key));
    }
  }

  return {
    kept,
    pending,
    problems,
    count: kept.length + pending.length,
    add,
    remove: (id: string) => setRemoved((r) => [...r, id]),
    removePending: (key: string) => setPending((p) => p.filter((x) => x.key !== key)),
    commit,
  };
}

export function ProjectImagesField({ projectId, images, disabled }: { projectId: string | null; images: ReturnType<typeof useProjectImages>; disabled: boolean }) {
  const [dragging, setDragging] = useState(false);
  const tiles = [
    ...images.kept.map((i) => ({ key: i.id, src: `/backend/admin/repos/${projectId}/images/${i.id}`, remove: () => images.remove(i.id) })),
    ...images.pending.map((p) => ({ key: p.key, src: p.url, remove: () => images.removePending(p.key) })),
  ];

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="label-mono mb-2 text-[0.62rem] text-text-3">
        Pictures ({images.count}/{MAX_IMAGES})
      </legend>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) images.add(e.dataTransfer.files);
        }}
        className={cn(
          "grid min-h-24 cursor-pointer place-items-center rounded-[12px] border border-dashed px-4 text-center text-sm text-text-3 transition-colors focus-within:border-amber/60",
          dragging ? "border-amber bg-amber/[0.05]" : "border-line-strong bg-recess hover:border-amber/50",
        )}
      >
        <input
          type="file"
          multiple
          accept={ACCEPT.join(",")}
          className="sr-only"
          aria-label="Add pictures"
          onChange={(e) => {
            images.add(e.target.files ?? []);
            e.target.value = "";
          }}
        />
        Drop pictures here, or click to choose
      </label>
      <p className="mt-1.5 text-xs text-text-3">JPEG, PNG or WebP, up to 5 MB each. The first one is the cover.</p>
      {images.problems.length > 0 && (
        <ul role="alert" className="mt-1.5 text-xs text-bad">
          {images.problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {tiles.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {tiles.map((t, i) => (
            <li key={t.key} className="relative aspect-video overflow-hidden rounded-[10px] border border-line bg-recess">
              {/* eslint-disable-next-line @next/next/no-img-element -- local file or signed-in preview */}
              <img src={t.src} alt={`Picture ${i + 1}`} className="size-full object-cover" />
              {i === 0 && <span className="on-dark absolute bottom-1 left-1 rounded-full bg-black/70 px-2 py-0.5 text-[0.62rem] text-amber">Cover</span>}
              <button
                type="button"
                onClick={t.remove}
                aria-label={`Remove picture ${i + 1}`}
                className="on-dark absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-black/70 text-text hover:bg-black"
              >
                <CloseIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
