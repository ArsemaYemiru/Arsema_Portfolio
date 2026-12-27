"use client";

import { useState } from "react";
import { api, formatDate, refreshCounts, useApi } from "@/lib/admin-api";
import type { AdminRepo, RepoStatus } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useSync } from "./overview-view";
import { ProjectDrawer, PublishDialog } from "./project-dialogs";
import { Badge, Button, Card, ConfirmButton, EmptyState, ErrorBlock, LoadingBlock, PageHeader, Spinner, Tabs } from "./ui";

type Tab = "new" | "DRAFT" | "PUBLISHED" | "HIDDEN" | "all";

const statusTone: Record<RepoStatus, "default" | "green" | "red"> = { DRAFT: "default", PUBLISHED: "green", HIDDEN: "red" };
const statusLabel: Record<RepoStatus, string> = { DRAFT: "Draft", PUBLISHED: "Published", HIDDEN: "Hidden" };

export function ProjectsView() {
  const toast = useToast();
  const { data, setData, error, loading, reload } = useApi<AdminRepo[]>("/admin/repos?status=all");
  const [tab, setTab] = useState<Tab | null>(null);
  const [editing, setEditing] = useState<AdminRepo | "new" | null>(null);
  const [publishing, setPublishing] = useState<AdminRepo | null>(null);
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
      store(updated);
      if (message) toast(message);
      return updated;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
      return null;
    }
  }

  /** Puts a saved project in the list, whether it's new or changed. */
  function store(saved: AdminRepo) {
    setData((list) => (list?.some((r) => r.id === saved.id) ? list.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...(list ?? [])]));
    refreshCounts();
  }

  async function remove(repo: AdminRepo) {
    try {
      await api(`/admin/repos/${repo.id}`, { method: "DELETE" });
      setData((list) => (list ?? []).filter((r) => r.id !== repo.id));
      toast(`${repo.title ?? repo.name} deleted`);
      refreshCounts();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete the project", "error");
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
        description="Your public GitHub repositories, plus projects you add yourself. New repositories arrive as drafts — nothing appears on the portfolio until you publish it."
        actions={
          <>
            <Button onClick={sync} disabled={syncing}>
              {syncing && <Spinner />} Sync now
            </Button>
            <Button variant="primary" onClick={() => setEditing("new")}>
              Add project
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Filter projects"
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
          title={active === "new" ? "Nothing new" : "No projects here"}
          body={repos.length === 0 ? "Run a sync to pull your public repositories from GitHub, or add a project yourself." : "Try another tab."}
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
                    {r.githubId === null && <Badge>Added by you</Badge>}
                    {r.fork && <Badge>Fork</Badge>}
                    {r.archived && <Badge>Archived</Badge>}
                    {r.missing && <Badge tone="red">Gone from GitHub</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-text-2">{r.summary ?? r.description ?? <span className="text-text-3 italic">No description</span>}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 font-mono text-[0.68rem] text-text-3">
                    {r.fullName && <span>{r.fullName}</span>}
                    {r.language && <span>{r.language}</span>}
                    {r.pushedAt && <span>pushed {formatDate(r.pushedAt)}</span>}
                    <span>
                      {r.images.length} {r.images.length === 1 ? "picture" : "pictures"}
                    </span>
                    {r.stars > 0 && <span>★ {r.stars}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {r.htmlUrl && (
                    <a href={r.htmlUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 px-2 text-xs text-text-3 hover:text-amber">
                      {r.githubId === null ? "Code" : "GitHub"} <ArrowUpRightIcon className="size-3" />
                    </a>
                  )}
                  {r.githubId === null && <ConfirmButton onConfirm={() => remove(r)}>Delete</ConfirmButton>}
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
                      <Button size="sm" variant="primary" onClick={() => setPublishing(r)}>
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
        <ProjectDrawer
          project={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onStored={store}
          onSaved={(saved) => {
            if (editing === "new") setTab(saved.status);
            setEditing(null);
          }}
        />
      )}
      {publishing && <PublishDialog project={publishing} onClose={() => setPublishing(null)} onStored={store} onPublished={() => setPublishing(null)} />}
    </>
  );
}
