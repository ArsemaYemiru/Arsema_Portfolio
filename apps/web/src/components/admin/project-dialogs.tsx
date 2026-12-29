"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/admin-api";
import type { AdminRepo, RepoStatus } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { ProjectImagesField, useProjectImages } from "./project-images";
import { Button, Field, Spinner, Toggle, inputClass } from "./ui";

/** A native modal: the browser traps focus, handles Escape and keeps the page behind inert. */
function Modal({ labelledBy, busy, onClose, className, children }: { labelledBy: string; busy: boolean; onClose: () => void; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        // A file input inside fires its own "cancel" when the picker is dismissed.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
      className={cn("border-line bg-recess text-text backdrop:bg-black/60", className)}
    >
      {children}
    </dialog>
  );
}

function DialogHeader({ id, eyebrow, title, busy, onClose }: { id: string; eyebrow: string; title: string; busy: boolean; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line p-5">
      <div className="min-w-0">
        <p className="label-mono text-[0.62rem] text-text-3">{eyebrow}</p>
        <h2 id={id} className="mt-1 truncate font-display text-xl font-bold">
          {title}
        </h2>
      </div>
      <button type="button" onClick={onClose} disabled={busy} className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-line" aria-label="Close">
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}

type DialogProps = {
  onClose: () => void;
  /** Called with every state the server confirmed, even if a later step fails. */
  onStored: (project: AdminRepo) => void;
};

/** Asks for pictures, then puts the project and its pictures on the site together. */
export function PublishDialog({ project, onClose, onStored, onPublished }: DialogProps & { project: AdminRepo; onPublished: () => void }) {
  const toast = useToast();
  const images = useProjectImages(project.images);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Pictures first: if one fails, the project stays unpublished rather than going live without it.
      await images.commit(project.id);
      onStored(await api<AdminRepo>(`/admin/repos/${project.id}`, { method: "PATCH", json: { status: "PUBLISHED", isNew: false } }));
      toast(`${project.title ?? project.name} is live on the portfolio`);
      onPublished();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't publish the project");
      setBusy(false);
    }
  }

  return (
    <Modal labelledBy="publish-title" busy={busy} onClose={onClose} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-[16px] border">
      <form onSubmit={submit}>
        <DialogHeader id="publish-title" eyebrow="Publish project" title={project.title ?? project.name} busy={busy} onClose={onClose} />
        <div className="grid gap-4 p-5">
          <p className="text-sm text-text-2">Add pictures of the website or system. They go live with the project, and visitors can open them full screen.{project.preview && " Without pictures, the site shows this project's illustrated preview."}</p>
          <ProjectImagesField projectId={project.id} images={images} disabled={busy} />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line p-5">
          {error && (
            <p role="alert" className="mr-auto text-sm text-red-300">
              {error}
            </p>
          )}
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} {busy ? "Publishing…" : images.count === 0 ? "Publish without pictures" : "Publish"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Limits mirror the API (apps/api/src/github/github.schemas.ts). All optional.
const showcaseFields = [
  { name: "period", label: "Period", placeholder: "March 2026 – May 2026", max: 60, hint: undefined },
  { name: "role", label: "Your role", placeholder: "Full-Stack Developer", max: 80, hint: undefined },
  { name: "category", label: "Filter group", placeholder: "Commerce & Ops", max: 40, hint: "Same text = same filter button." },
  { name: "label", label: "Line above the title", placeholder: "Stock & Ledger Sync", max: 60, hint: undefined },
  { name: "tagline", label: "Short tagline", placeholder: "Live production", max: 60, hint: undefined },
] as const;

/** Edits a project, or adds one by hand when `project` is null. */
export function ProjectDrawer({ project, onClose, onStored, onSaved }: DialogProps & { project: AdminRepo | null; onSaved: (project: AdminRepo) => void }) {
  const toast = useToast();
  const manual = project === null || project.githubId === null;
  const [title, setTitle] = useState(project?.title ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [tags, setTags] = useState((project?.tags.length ? project.tags : (project?.topics ?? [])).join(", "));
  const [homepage, setHomepage] = useState(project?.homepage ?? "");
  const [htmlUrl, setHtmlUrl] = useState(project?.htmlUrl ?? "");
  const [details, setDetails] = useState({
    period: project?.period ?? "",
    role: project?.role ?? "",
    category: project?.category ?? "",
    label: project?.label ?? "",
    tagline: project?.tagline ?? "",
  });
  const [workflows, setWorkflows] = useState((project?.workflows ?? []).join("\n"));
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [sortOrder, setSortOrder] = useState(project?.sortOrder ?? 0);
  const [status, setStatus] = useState<RepoStatus>(project?.status ?? "DRAFT");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const images = useProjectImages(project?.images ?? []);
  // Set once a new project exists, so retrying after a failed upload doesn't create it twice.
  const [createdId, setCreatedId] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
    const workflowList = workflows
      .split("\n")
      .map((w) => w.trim())
      .filter(Boolean);
    const body = {
      title,
      summary,
      tags: tagList,
      featured,
      sortOrder,
      ...(manual ? { ...details, workflows: workflowList, homepage: homepage.trim(), htmlUrl: htmlUrl.trim() } : {}),
    };
    try {
      let id = project?.id ?? createdId;
      if (!id) {
        // Created as a draft; the chosen status is applied last, once the pictures are in.
        const created = await api<AdminRepo>("/admin/repos", { method: "POST", json: body });
        id = created.id;
        setCreatedId(id);
        onStored(created);
      }
      await images.commit(id);
      const saved = await api<AdminRepo>(`/admin/repos/${id}`, { method: "PATCH", json: { ...body, status, isNew: false } });
      onStored(saved);
      toast(project ? "Saved" : status === "PUBLISHED" ? `${title} is live on the portfolio` : "Project added");
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setBusy(false);
    }
  }

  return (
    <Modal labelledBy="project-drawer-title" busy={busy} onClose={onClose} className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-lg border-l">
      <form onSubmit={submit} className="flex h-full flex-col">
        <DialogHeader
          id="project-drawer-title"
          eyebrow={project ? "Edit how it appears" : "Not on GitHub, or not public"}
          title={project ? (project.fullName ?? project.name) : "Add a project"}
          busy={busy}
          onClose={onClose}
        />
        <div className="grid flex-1 content-start gap-5 overflow-y-auto p-5">
          <Field label="Status">
            {(id) => (
              <select id={id} value={status} onChange={(e) => setStatus(e.target.value as RepoStatus)} className={inputClass}>
                <option value="DRAFT">Draft — not on the site</option>
                <option value="PUBLISHED">Published — shown on the site</option>
                <option value="HIDDEN">Hidden — never show</option>
              </select>
            )}
          </Field>
          <Field label={manual ? "Title" : "Display title"} hint={manual ? undefined : `Leave empty to use “${project?.name}”.`}>
            {(id) => (
              <input
                id={id}
                value={title}
                maxLength={120}
                required={manual}
                pattern={manual ? ".*\\S.*" : undefined}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={project?.name ?? "Clinic management system"}
                className={inputClass}
              />
            )}
          </Field>
          <Field label="Summary" hint={manual ? undefined : "Leave empty to use the GitHub description."}>
            {(id) => (
              <textarea
                id={id}
                rows={4}
                value={summary}
                maxLength={600}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={project?.description ?? "What does this project do?"}
                className={cn(inputClass, "resize-y")}
              />
            )}
          </Field>
          <Field label="Tags" hint={manual ? "Comma-separated, up to 12." : "Comma-separated, up to 12. Defaults to the GitHub topics."}>
            {(id) => <input id={id} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Next.js, NestJS, Prisma" className={inputClass} />}
          </Field>
          {manual && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {showcaseFields.map((f) => (
                  <Field key={f.name} label={f.label} hint={f.hint}>
                    {(id) => (
                      <input
                        id={id}
                        value={details[f.name]}
                        maxLength={f.max}
                        onChange={(e) => setDetails((d) => ({ ...d, [f.name]: e.target.value }))}
                        placeholder={f.placeholder}
                        className={inputClass}
                      />
                    )}
                  </Field>
                ))}
              </div>
              <Field label="Workflows (optional)" hint="One per line, up to 10. Shown under “View Workflows”.">
                {(id) => <textarea id={id} rows={4} value={workflows} onChange={(e) => setWorkflows(e.target.value)} className={cn(inputClass, "resize-y")} />}
              </Field>
              <Field label="Website link (optional)">
                {(id) => <input id={id} type="url" value={homepage} maxLength={500} onChange={(e) => setHomepage(e.target.value)} placeholder="https://" className={inputClass} />}
              </Field>
              <Field label="Code link (optional)">
                {(id) => <input id={id} type="url" value={htmlUrl} maxLength={500} onChange={(e) => setHtmlUrl(e.target.value)} placeholder="https://" className={inputClass} />}
              </Field>
            </>
          )}
          <ProjectImagesField projectId={project?.id ?? createdId} images={images} disabled={busy} />
          <Field label="Sort order" hint="Lower numbers appear first.">
            {(id) => <input id={id} type="number" min={-1000} max={1000} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className={cn(inputClass, "w-32")} />}
          </Field>
          <Toggle checked={featured} onChange={setFeatured} label="Featured (shown wider, first)" />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line p-5">
          {error && (
            <p role="alert" className="mr-auto text-sm text-red-300">
              {error}
            </p>
          )}
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} {project ? "Save" : "Add project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
