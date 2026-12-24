"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { HeroContent, HeroPanel, PortraitMeta, SummaryContent } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { HeroPanelForm } from "./hero-panel-form";
import { Button, Card, ErrorBlock, Field, LoadingBlock, PageHeader, Spinner, inputClass } from "./ui";

export function ContentView() {
  const { data, error, loading, reload } = useApi<{ hero: HeroContent; summary: SummaryContent; heroPanel: HeroPanel; portrait: (NonNullable<PortraitMeta> & { size: number }) | null }>("/admin/content");
  return (
    <>
      <PageHeader title="Site text" description="The hero panel and introduction, and the professional summary. Changes go live as soon as you save." />
      {error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : loading || !data ? (
        <LoadingBlock />
      ) : (
        <div className="grid gap-6">
          <HeroPanelForm initialPanel={data.heroPanel} initialPortrait={data.portrait} />
          <HeroForm initial={data.hero} />
          <SummaryForm initial={data.summary} />
        </div>
      )}
    </>
  );
}

function useSave(key: "hero" | "summary") {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function save(value: unknown) {
    setBusy(true);
    try {
      await api(`/admin/content/${key}`, { method: "PUT", json: value });
      toast("Saved — the site is updated");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  }
  return { save, busy };
}

function HeroForm({ initial }: { initial: HeroContent }) {
  const [hero, setHero] = useState(initial);
  const { save, busy } = useSave("hero");
  return (
    <Card className="p-5 sm:p-6">
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(hero);
        }}
      >
        <h2 className="font-display text-lg font-bold">Hero</h2>
        <Field label="Role line">
          {(id) => <input id={id} required minLength={2} maxLength={80} value={hero.role} onChange={(e) => setHero({ ...hero, role: e.target.value })} className={inputClass} />}
        </Field>
        <Field label="Description" hint={`${hero.description.length}/400`}>
          {(id) => (
            <textarea
              id={id}
              required
              minLength={10}
              maxLength={400}
              rows={3}
              value={hero.description}
              onChange={(e) => setHero({ ...hero, description: e.target.value })}
              className={cn(inputClass, "resize-y")}
            />
          )}
        </Field>
        <Field label="Availability badge (optional)" hint="Leave empty to hide the badge.">
          {(id) => (
            <input id={id} maxLength={120} value={hero.availability} onChange={(e) => setHero({ ...hero, availability: e.target.value })} placeholder="Open to new projects" className={inputClass} />
          )}
        </Field>
        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} Save hero
          </Button>
        </div>
      </form>
    </Card>
  );
}

function SummaryForm({ initial }: { initial: SummaryContent }) {
  const [s, setS] = useState(initial);
  const { save, busy } = useSave("summary");

  const setParagraph = (i: number, v: string) => setS({ ...s, paragraphs: s.paragraphs.map((p, j) => (j === i ? v : p)) });
  const setArea = (i: number, k: "title" | "body", v: string) => setS({ ...s, focusAreas: s.focusAreas.map((a, j) => (j === i ? { ...a, [k]: v } : a)) });

  return (
    <Card className="p-5 sm:p-6">
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(s);
        }}
      >
        <h2 className="font-display text-lg font-bold">Professional summary</h2>
        <Field label="Heading">
          {(id) => <input id={id} required minLength={2} maxLength={120} value={s.heading} onChange={(e) => setS({ ...s, heading: e.target.value })} className={inputClass} />}
        </Field>

        <fieldset className="grid gap-3">
          <legend className="label-mono mb-2 text-[0.62rem] text-text-3">Paragraphs (the first is shown large)</legend>
          {s.paragraphs.map((p, i) => (
            <div key={i} className="flex gap-2">
              <textarea
                aria-label={`Paragraph ${i + 1}`}
                required
                minLength={10}
                maxLength={1200}
                rows={3}
                value={p}
                onChange={(e) => setParagraph(i, e.target.value)}
                className={cn(inputClass, "resize-y")}
              />
              <Button size="sm" variant="ghost" disabled={s.paragraphs.length <= 1} aria-label={`Remove paragraph ${i + 1}`} onClick={() => setS({ ...s, paragraphs: s.paragraphs.filter((_, j) => j !== i) })}>
                ✕
              </Button>
            </div>
          ))}
          {s.paragraphs.length < 4 && (
            <Button size="sm" className="justify-self-start" onClick={() => setS({ ...s, paragraphs: [...s.paragraphs, ""] })}>
              Add paragraph
            </Button>
          )}
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="label-mono mb-2 text-[0.62rem] text-text-3">Focus areas (bento tiles)</legend>
          {s.focusAreas.map((a, i) => (
            <div key={i} className="grid gap-2 rounded-[12px] border border-line bg-recess/60 p-3 sm:grid-cols-[200px_minmax(0,1fr)_auto]">
              <input aria-label={`Focus area ${i + 1} title`} required minLength={2} maxLength={60} value={a.title} onChange={(e) => setArea(i, "title", e.target.value)} className={inputClass} />
              <input aria-label={`Focus area ${i + 1} description`} required minLength={2} maxLength={240} value={a.body} onChange={(e) => setArea(i, "body", e.target.value)} className={inputClass} />
              <Button size="sm" variant="ghost" disabled={s.focusAreas.length <= 1} aria-label={`Remove focus area ${i + 1}`} onClick={() => setS({ ...s, focusAreas: s.focusAreas.filter((_, j) => j !== i) })}>
                ✕
              </Button>
            </div>
          ))}
          {s.focusAreas.length < 9 && (
            <Button size="sm" className="justify-self-start" onClick={() => setS({ ...s, focusAreas: [...s.focusAreas, { title: "", body: "" }] })}>
              Add focus area
            </Button>
          )}
        </fieldset>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} Save summary
          </Button>
        </div>
      </form>
    </Card>
  );
}
