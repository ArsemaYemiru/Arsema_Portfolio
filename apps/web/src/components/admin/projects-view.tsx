"use client";

import { useEffect, useState } from "react";
import { api, formatDate, refreshCounts, useApi } from "@/lib/admin-api";
import type { AdminRepo, RepoStatus } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { ArrowUpRightIcon, CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useSync } from "./overview-view";
import { Badge, Button, Card, EmptyState, ErrorBlock, Field, LoadingBlock, PageHeader, Spinner, Tabs, Toggle, inputClass } from "./ui";

type Tab = "new" | "DRAFT" | "PUBLISHED" | "HIDDEN" | "all";

const statusTone: Record<RepoStatus, "default" | "green" | "red"> = { DRAFT: "default", PUBLISHED: "green", HIDDEN: "red" };
const statusLabel: Record<RepoStatus, string> = { DRAFT: "Draft", PUBLISHED: "Published", HIDDEN: "Hidden" };

export function ProjectsView() {
  const toast = useToast();
  const { data, setData, error, loading, reload } = useApi<AdminRepo[]>("/admin/repos?status=all");
  const [tab, setTab] = useState<Tab | null>(null);
  const [editing, setEditing] = useState<AdminRepo | null>(null);
  const { sync, syncing } = useSync(reload);

  const repos = data ?? [];
  const counts = {
    new: repos.filter((r) => r.isNew).length,
    DRAFT: repos.filter((r) => r.status === "DRAFT").length,
    PUBLISHED: repos.filter((r) => r.status === "PUBLISHED").length,
    HIDDEN: repos.filter((r) => r.status === "HIDDEN").length,
    all: repos.length,
  };
  // Open on "New" when there's something new, otherwise on Drafts.
  const active: Tab = tab ?? (counts.new > 0 ? "new" : "DRAFT");
  const visible = repos.filter((r) => (active === "all" ? true : active === "new" ? r.isNew : r.status === active));

  async function patch(repo: AdminRepo, body: Partial<AdminRepo>, message?: string) {
    try {
      const updated = await api<AdminRepo>(`/admin/repos/${repo.id}`, { method: "PATCH", json: body });
      setData((list) => (list ?? []).map((r) => (r.id === updated.id ? updated : r)));
      if (message) toast(message);
      refreshCounts();
      return updated;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
      return null;
    }
  }

  async function markAllSeen() {
    try {
      await api("/admin/repos/seen", { method: "POST" });
      setData((list) => (list ?? []).map((r) => ({ ...r, isNew: false })));
      refreshCounts();
      setTab("DRAFT");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Projects"
        description="Every public repository on your GitHub. New ones arrive here as drafts — nothing appears on the portfolio until you publish it."
        actions={
          <Button variant="primary" onClick={sync} disabled={syncing}>
            {syncing && <Spinner />} Sync now
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Filter repositories"
          value={active}
          onChange={setTab}
          items={[
            { id: "new", label: "New", count: counts.new },
            { id: "DRAFT", label: "Drafts", count: counts.DRAFT },
            { id: "PUBLISHED", label: "Published", count: counts.PUBLISHED },
            { id: "HIDDEN", label: "Hidden", count: counts.HIDDEN },
            { id: "all", label: "All", count: counts.all },
          ]}
        />
        {counts.new > 0 && (
          <Button size="sm" variant="ghost" onClick={markAllSeen}>
            Mark all as seen
          </Button>
        )}
      </div>

      {error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingBlock />
      ) : visible.length === 0 ? (
        <EmptyState
          title={active === "new" ? "Nothing new" : "No repositories here"}
          body={repos.length === 0 ? "Run a sync to pull your public repositories from GitHub." : "Try another tab."}
          action={
            repos.length === 0 ? (
              <Button variant="primary" onClick={sync} disabled={syncing}>
                Sync now
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-2">
          {visible.map((r) => (
            <li key={r.id}>
              <Card className={cn("flex flex-col gap-4 p-4 sm:flex-row sm:items-center", r.isNew && "border-amber/25")}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-display font-bold">{r.title ?? r.name}</h2>
                    {r.isNew && <Badge tone="amber">New</Badge>}
                    <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>
                    {r.featured && <Badge tone="sky">Featured</Badge>}
                    {r.fork && <Badge>Fork</Badge>}
                    {r.archived && <Badge>Archived</Badge>}
                    {r.missing && <Badge tone="red">Gone from GitHub</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-text-2">{r.summary ?? r.description ?? <span className="text-text-3 italic">No description</span>}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 font-mono text-[0.68rem] text-text-3">
                    <span>{r.fullName}</span>
                    {r.language && <span>{r.language}</span>}
                    <span>pushed {formatDate(r.pushedAt)}</span>
                    {r.stars > 0 && <span>★ {r.stars}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a href={r.htmlUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 px-2 text-xs text-text-3 hover:text-amber">
                    GitHub <ArrowUpRightIcon className="size-3" />
                  </a>
                  <Button size="sm" onClick={() => setEditing(r)}>
                    Edit
                  </Button>
                  {r.status === "PUBLISHED" ? (
                    <Button size="sm" variant="ghost" onClick={() => patch(r, { status: "HIDDEN", isNew: false }, `${r.name} hidden from the site`)}>
                      Unpublish
                    </Button>
                  ) : (
                    <>
                      {r.status !== "HIDDEN" && (
                        <Button size="sm" variant="ghost" onClick={() => patch(r, { status: "HIDDEN", isNew: false }, `${r.name} hidden`)}>
                          Hide
                        </Button>
                      )}
                      <Button size="sm" variant="primary" onClick={() => patch(r, { status: "PUBLISHED", isNew: false }, `${r.name} is live on the portfolio`)}>
                        Publish
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <RepoDrawer
          repo={editing}
          onClose={() => setEditing(null)}
          onSave={async (body) => {
            const ok = await patch(editing, { ...body, isNew: false }, "Saved");
            if (ok) setEditing(null);
          }}
        />
      )}
    </>
  );
}

function RepoDrawer({ repo, onClose, onSave }: { repo: AdminRepo; onClose: () => void; onSave: (body: Partial<AdminRepo>) => Promise<void> }) {
  const [title, setTitle] = useState(repo.title ?? "");
  const [summary, setSummary] = useState(repo.summary ?? "");
  const [tags, setTags] = useState((repo.tags.length ? repo.tags : repo.topics).join(", "));
  const [featured, setFeatured] = useState(repo.featured);
  const [sortOrder, setSortOrder] = useState(repo.sortOrder);
  const [status, setStatus] = useState<RepoStatus>(repo.status);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
    await onSave({ title, summary, tags: tagList, featured, sortOrder, status } as Partial<AdminRepo>);
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="repo-drawer-title">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form onSubmit={submit} className="absolute inset-y-0 right-0 flex w-full max-w-lg animate-fade-up flex-col border-l border-line bg-recess">
        <div className="flex items-start justify-between gap-4 border-b border-line p-5">
          <div className="min-w-0">
            <p className="label-mono text-[0.62rem] text-text-3">Edit how it appears</p>
            <h2 id="repo-drawer-title" className="mt-1 truncate font-display text-xl font-bold">
              {repo.fullName}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-line" aria-label="Close">
            <CloseIcon className="size-4" />
          </button>
        </div>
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
          <Field label="Display title" hint={`Leave empty to use “${repo.name}”.`}>
            {(id) => <input id={id} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder={repo.name} className={inputClass} />}
          </Field>
          <Field label="Summary" hint="Leave empty to use the GitHub description.">
            {(id) => (
              <textarea
                id={id}
                rows={4}
                value={summary}
                maxLength={600}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={repo.description ?? "What does this project do?"}
                className={cn(inputClass, "resize-y")}
              />
            )}
          </Field>
          <Field label="Tags" hint="Comma-separated, up to 12. Defaults to the GitHub topics.">
            {(id) => <input id={id} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Next.js, NestJS, Prisma" className={inputClass} />}
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            {(id) => <input id={id} type="number" min={-1000} max={1000} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className={cn(inputClass, "w-32")} />}
          </Field>
          <Toggle checked={featured} onChange={setFeatured} label="Featured (shown wider, first)" />
        </div>
        <div className="flex justify-end gap-2 border-t border-line p-5">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} Save
          </Button>
        </div>
      </form>
    </div>
  );
}
