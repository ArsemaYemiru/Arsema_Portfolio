"use client";

import Link from "next/link";
import { useState } from "react";
import { api, refreshCounts, timeAgo, useApi } from "@/lib/admin-api";
import type { Overview, SyncResult } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { VisitsCard } from "./visits-card";
import { Button, Card, ErrorBlock, LoadingBlock, PageHeader, Spinner } from "./ui";

export function useSync(onDone: () => void) {
  const toast = useToast();
  const [syncing, setSyncing] = useState(false);
  async function sync() {
    setSyncing(true);
    try {
      const r = await api<SyncResult>("/admin/repos/sync", { method: "POST" });
      toast(r.added > 0 ? `${r.added} new ${r.added === 1 ? "repository" : "repositories"} found` : `Up to date · ${r.total} repositories`);
      onDone();
      refreshCounts();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Sync failed", "error");
    } finally {
      setSyncing(false);
    }
  }
  return { sync, syncing };
}

export function OverviewView() {
  const { data, error, loading, reload } = useApi<Overview>("/admin/overview");
  const { sync, syncing } = useSync(reload);

  const syncButton = (
    <Button variant="primary" onClick={sync} disabled={syncing}>
      {syncing && <Spinner />} Sync GitHub now
    </Button>
  );

  if (error) return <ErrorBlock message={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock />;
  if (!data) return null;

  const cards = [
    {
      href: "/admin/projects",
      label: "New repositories",
      value: data.repos.new,
      note: `${data.repos.published} published · ${data.repos.total} total`,
      highlight: data.repos.new > 0,
    },
    {
      href: "/admin/messages",
      label: "Unread messages",
      value: data.messages.unread,
      note: `${data.messages.total} in total`,
      highlight: data.messages.unread > 0,
    },
    {
      href: "/admin/cvs",
      label: "Published CV",
      value: data.cv.published ? "Live" : "None",
      note: data.cv.published ? data.cv.published.label : `${data.cv.total} uploaded`,
      highlight: false,
    },
  ];

  return (
    <>
      <PageHeader title="Overview" description="What's waiting for you, and what's live on the portfolio." actions={syncButton} />
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group">
            <Card className="h-full p-5 transition-colors group-hover:border-line-strong">
              <p className="label-mono text-[0.62rem] text-text-3">{c.label}</p>
              <p className={`mt-3 font-display text-4xl font-bold ${c.highlight ? "text-amber" : ""}`}>{c.value}</p>
              <p className="mt-2 truncate text-sm text-text-2">{c.note}</p>
            </Card>
          </Link>
        ))}
      </div>

      <VisitsCard />

      <Card className="mt-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="label-mono text-[0.62rem] text-text-3">GitHub sync</p>
            <p className="mt-1 text-sm text-text-2">
              {data.lastSync ? (
                <>
                  Last checked <span className="text-text">{timeAgo(data.lastSync.syncedAt)}</span> · {data.lastSync.total} public repositories
                </>
              ) : (
                "Not synced yet."
              )}{" "}
              Checks automatically every 15 minutes.
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
