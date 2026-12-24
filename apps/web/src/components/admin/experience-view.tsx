"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { ExperienceItem } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, ConfirmButton, EmptyState, ErrorBlock, Field, LoadingBlock, PageHeader, Spinner, Toggle, inputClass } from "./ui";

type Draft = Omit<ExperienceItem, "id" | "sortOrder"> & { id?: string };

const blank: Draft = { organization: "", role: "", engagement: "", period: "", current: false, highlights: [], stack: [], visible: true };

export function ExperienceView() {
  const toast = useToast();
  const { data, setData, error, loading, reload } = useApi<ExperienceItem[]>("/admin/experience");
  const [editing, setEditing] = useState<Draft | null>(null);
  const items = data ?? [];

  async function move(index: number, dir: -1 | 1) {
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setData(next);
    try {
      await api("/admin/experience/order", { method: "PUT", json: { ids: next.map((x) => x.id) } });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Reorder failed", "error");
      reload();
    }
  }

  async function toggleVisible(item: ExperienceItem) {
    try {
      const updated = await api<ExperienceItem>(`/admin/experience/${item.id}`, { method: "PATCH", json: { visible: !item.visible } });
      setData((l) => (l ?? []).map((x) => (x.id === updated.id ? updated : x)));
      toast(updated.visible ? "Shown on the site" : "Hidden from the site");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    }
  }

  async function remove(item: ExperienceItem) {
    try {
      await api(`/admin/experience/${item.id}`, { method: "DELETE" });
      setData((l) => (l ?? []).filter((x) => x.id !== item.id));
      toast("Experience deleted");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Experience"
        description="Roles shown in the Experience section, in this order."
        actions={
          <Button variant="primary" onClick={() => setEditing({ ...blank })}>
            Add experience
          </Button>
        }
      />

      {editing && (
        <ExperienceForm
          draft={editing}
          onCancel={() => setEditing(null)}
          onSaved={(saved, created) => {
            setData((l) => (created ? [saved, ...(l ?? [])] : (l ?? []).map((x) => (x.id === saved.id ? saved : x))));
            setEditing(null);
            toast(created ? "Experience added" : "Saved");
          }}
        />
      )}

      {error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingBlock />
      ) : items.length === 0 ? (
        <EmptyState title="No experience yet" body="Add your first role." />
      ) : (
        <ol className="grid gap-2">
          {items.map((item, i) => (
            <li key={item.id}>
              <Card className={cn("flex flex-col gap-4 p-4 sm:flex-row sm:items-center", !item.visible && "opacity-60")}>
                <div className="flex shrink-0 gap-1 sm:flex-col">
                  <Button size="sm" variant="ghost" aria-label={`Move ${item.organization} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </Button>
                  <Button size="sm" variant="ghost" aria-label={`Move ${item.organization} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </Button>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display font-bold">{item.organization}</h2>
                    {item.current && <Badge tone="amber">Current</Badge>}
                    {!item.visible && <Badge>Hidden</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm text-text-2">
                    {item.role}
                    {item.engagement && <span className="text-text-3"> · {item.engagement}</span>}
                  </p>
                  <p className="mt-1 font-mono text-[0.68rem] text-text-3">
                    {item.period} · {item.highlights.length} highlights · {item.stack.length} technologies
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button size="sm" variant="ghost" onClick={() => toggleVisible(item)}>
                    {item.visible ? "Hide" : "Show"}
                  </Button>
                  <Button size="sm" onClick={() => setEditing({ ...item })}>
                    Edit
                  </Button>
                  <ConfirmButton onConfirm={() => remove(item)}>Delete</ConfirmButton>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function ExperienceForm({ draft, onCancel, onSaved }: { draft: Draft; onCancel: () => void; onSaved: (saved: ExperienceItem, created: boolean) => void }) {
  const toast = useToast();
  const [d, setD] = useState({
    ...draft,
    visible: draft.visible ?? true,
    engagement: draft.engagement ?? "",
    highlightsText: draft.highlights.join("\n"),
    stackText: draft.stack.join(", "),
  });
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((s) => ({ ...s, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const body = {
      organization: d.organization,
      role: d.role,
      engagement: d.engagement,
      period: d.period,
      current: d.current,
      visible: d.visible,
      highlights: d.highlightsText
        .split("\n")
        .map((s) => s.replace(/^[-•*]\s*/, "").trim())
        .filter(Boolean),
      stack: d.stackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      const saved = draft.id
        ? await api<ExperienceItem>(`/admin/experience/${draft.id}`, { method: "PATCH", json: body })
        : await api<ExperienceItem>("/admin/experience", { method: "POST", json: body });
      onSaved(saved, !draft.id);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6 border-amber/25 p-5 sm:p-6">
      <form onSubmit={submit} className="grid gap-5">
        <h2 className="font-display text-lg font-bold">{draft.id ? `Edit ${draft.organization}` : "New experience"}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Organization / project">
            {(id) => <input id={id} required minLength={2} maxLength={120} value={d.organization} onChange={(e) => set("organization", e.target.value)} className={inputClass} />}
          </Field>
          <Field label="Role">
            {(id) => <input id={id} required minLength={2} maxLength={120} value={d.role} onChange={(e) => set("role", e.target.value)} placeholder="Full-Stack Developer" className={inputClass} />}
          </Field>
          <Field label="Engagement (optional)">
            {(id) => <input id={id} maxLength={120} value={d.engagement} onChange={(e) => set("engagement", e.target.value)} placeholder="Employment-Assigned Project" className={inputClass} />}
          </Field>
          <Field label="Period">
            {(id) => <input id={id} required minLength={4} maxLength={60} value={d.period} onChange={(e) => set("period", e.target.value)} placeholder="October 2026 – Present" className={inputClass} />}
          </Field>
        </div>
        <Field label="Highlights" hint="One per line.">
          {(id) => <textarea id={id} rows={6} value={d.highlightsText} onChange={(e) => set("highlightsText", e.target.value)} className={cn(inputClass, "resize-y")} />}
        </Field>
        <Field label="Technologies" hint="Comma-separated.">
          {(id) => <input id={id} value={d.stackText} onChange={(e) => set("stackText", e.target.value)} placeholder="Next.js, NestJS, PostgreSQL" className={inputClass} />}
        </Field>
        <div className="flex flex-wrap gap-6">
          <Toggle checked={d.current} onChange={(v) => set("current", v)} label="Current role" />
          <Toggle checked={d.visible} onChange={(v) => set("visible", v)} label="Show on the site" />
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} {draft.id ? "Save" : "Add"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
