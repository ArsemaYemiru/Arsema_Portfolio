"use client";

import { useState } from "react";
import { api, formatDate, refreshCounts, timeAgo, useApi } from "@/lib/admin-api";
import type { AdminMessage } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { ChevronLeftIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { copyToClipboard, cn } from "@/lib/utils";
import { Badge, Button, Card, ConfirmButton, EmptyState, ErrorBlock, LoadingBlock, PageHeader, Tabs } from "./ui";

type Filter = "inbox" | "unread" | "archived" | "all";

export function MessagesView() {
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("inbox");
  const { data, setData, error, loading, reload } = useApi<AdminMessage[]>(`/admin/messages?filter=${filter}`);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const messages = data ?? [];
  const selected = messages.find((m) => m.id === selectedId) ?? null;

  async function update(m: AdminMessage, body: Partial<Pick<AdminMessage, "read" | "archived">>, note?: string) {
    try {
      const updated = await api<AdminMessage>(`/admin/messages/${m.id}`, { method: "PATCH", json: body });
      setData((list) => {
        const next = (list ?? []).map((x) => (x.id === updated.id ? updated : x));
        // Drop rows that no longer belong to the current filter.
        return next.filter((x) => (filter === "inbox" ? !x.archived : filter === "archived" ? x.archived : filter === "unread" ? !x.read || x.id === m.id : true));
      });
      if (body.archived !== undefined && filter !== "all") setSelectedId(null);
      refreshCounts();
      if (note) toast(note);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    }
  }

  async function remove(m: AdminMessage) {
    try {
      await api(`/admin/messages/${m.id}`, { method: "DELETE" });
      setData((list) => (list ?? []).filter((x) => x.id !== m.id));
      setSelectedId(null);
      refreshCounts();
      toast("Message deleted");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  }

  function open(m: AdminMessage) {
    setSelectedId(m.id);
    if (!m.read) void update(m, { read: true });
  }

  async function copy(value: string, what: string) {
    const ok = await copyToClipboard(value);
    toast(ok ? `${what} copied` : `Couldn't copy ${what.toLowerCase()}`, ok ? "success" : "error");
  }

  return (
    <>
      <PageHeader title="Messages" description="Sent from the contact form on your portfolio. Each one is also emailed to you." />
      <div className="mb-5">
        <Tabs
          label="Filter messages"
          value={filter}
          onChange={(f) => {
            setFilter(f);
            setSelectedId(null);
          }}
          items={[
            { id: "inbox", label: "Inbox" },
            { id: "unread", label: "Unread" },
            { id: "archived", label: "Archived" },
            { id: "all", label: "All" },
          ]}
        />
      </div>

      {error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingBlock />
      ) : messages.length === 0 ? (
        <EmptyState title="No messages" body={filter === "inbox" ? "When someone uses the contact form, their message lands here." : "Nothing in this view."} />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <ul className={cn("grid content-start gap-1.5", selected && "hidden lg:grid")} aria-label="Messages">
            {messages.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => open(m)}
                  aria-current={m.id === selectedId ? "true" : undefined}
                  className={cn(
                    "w-full rounded-[12px] border p-3.5 text-left transition-colors",
                    m.id === selectedId ? "border-amber/40 bg-raised" : "border-line bg-card hover:border-line-strong",
                  )}
                >
                  <span className="flex items-center gap-2">
                    {!m.read && <span className="size-2 shrink-0 rounded-full bg-amber" aria-label="Unread" />}
                    <span className={cn("truncate text-sm", m.read ? "text-text-2" : "font-semibold text-text")}>{m.name}</span>
                    <span className="ml-auto shrink-0 font-mono text-[0.65rem] text-text-3">{timeAgo(m.createdAt)}</span>
                  </span>
                  <span className="mt-1 block truncate text-xs text-text-3">{m.email}</span>
                  <span className="mt-1.5 line-clamp-2 block text-sm text-text-2">{m.body}</span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <Card className="p-5 sm:p-7">
              <button type="button" onClick={() => setSelectedId(null)} className="mb-4 inline-flex items-center gap-1 text-sm text-text-3 hover:text-text lg:hidden">
                <ChevronLeftIcon className="size-4" /> All messages
              </button>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-bold">{selected.name}</h2>
                  <p className="mt-1 font-mono text-xs text-text-3">{formatDate(selected.createdAt, true)}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selected.archived && <Badge>Archived</Badge>}
                  {selected.emailSent ? <Badge tone="green">Emailed to you</Badge> : <Badge tone="red">Email not sent</Badge>}
                </div>
              </div>

              <dl className="mt-6 grid gap-2 sm:grid-cols-2">
                <div className="rounded-[12px] border border-line bg-recess p-3.5">
                  <dt className="label-mono text-[0.6rem] text-text-3">Email</dt>
                  <dd className="mt-1 flex items-center justify-between gap-2">
                    <a href={`mailto:${selected.email}`} className="truncate text-sm hover:text-amber">
                      {selected.email}
                    </a>
                    <button type="button" className="shrink-0 text-xs text-text-3 hover:text-amber" onClick={() => copy(selected.email, "Email")}>
                      Copy
                    </button>
                  </dd>
                </div>
                <div className="rounded-[12px] border border-line bg-recess p-3.5">
                  <dt className="label-mono text-[0.6rem] text-text-3">Phone</dt>
                  <dd className="mt-1 flex items-center justify-between gap-2 text-sm">
                    {selected.phone ? (
                      <>
                        <a href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`} className="truncate hover:text-amber">
                          {selected.phone}
                        </a>
                        <button type="button" className="shrink-0 text-xs text-text-3 hover:text-amber" onClick={() => copy(selected.phone!, "Phone number")}>
                          Copy
                        </button>
                      </>
                    ) : (
                      <span className="text-text-3">Not provided</span>
                    )}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 text-[0.95rem] leading-relaxed whitespace-pre-wrap text-text">{selected.body}</p>

              <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-amber px-4 text-[0.82rem] font-semibold text-on-amber hover:bg-amber-hover"
                >
                  <MailIcon className="size-4" /> Reply by email
                </a>
                {selected.phone && (
                  <a
                    href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-card px-4 text-[0.82rem] font-semibold hover:bg-hover"
                  >
                    <PhoneIcon className="size-4" /> Call
                  </a>
                )}
                <Button onClick={() => update(selected, { read: !selected.read }, selected.read ? "Marked unread" : "Marked read")}>
                  Mark {selected.read ? "unread" : "read"}
                </Button>
                <Button onClick={() => update(selected, { archived: !selected.archived }, selected.archived ? "Moved to inbox" : "Archived")}>
                  {selected.archived ? "Unarchive" : "Archive"}
                </Button>
                <ConfirmButton size="md" onConfirm={() => remove(selected)}>
                  Delete
                </ConfirmButton>
              </div>
            </Card>
          ) : (
            <Card className="hidden place-items-center border-dashed p-10 text-sm text-text-3 lg:grid">Select a message to read it.</Card>
          )}
        </div>
      )}
    </>
  );
}
