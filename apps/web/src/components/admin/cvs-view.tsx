"use client";

import { useRef, useState } from "react";
import { api, formatBytes, formatDate, refreshCounts, useApi } from "@/lib/admin-api";
import type { AdminCv } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, ConfirmButton, EmptyState, ErrorBlock, Field, LoadingBlock, PageHeader, Spinner, inputClass } from "./ui";

const MAX_BYTES = 10 * 1024 * 1024;

export function CvsView() {
  const toast = useToast();
  const { data, setData, error, loading, reload } = useApi<AdminCv[]>("/admin/cvs");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const cvs = data ?? [];

  async function run(fn: () => Promise<unknown>, note: string) {
    try {
      await fn();
      toast(note);
      reload();
      refreshCounts();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Something went wrong", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="CVs"
        description="Upload as many versions as you like. Exactly one can be published — visitors can download or print it from the hero and contact sections."
      />
      <Uploader onUploaded={reload} />

      <div className="mt-6">
        {error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : loading && !data ? (
          <LoadingBlock />
        ) : cvs.length === 0 ? (
          <EmptyState title="No CVs yet" body="Upload a PDF above. Nothing is shown on the site until you publish one." />
        ) : (
          <ul className="grid gap-2">
            {cvs.map((cv) => (
              <li key={cv.id}>
                <Card className={cn("p-4", cv.published && "border-emerald-400/30")}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      {renaming === cv.id ? (
                        <form
                          className="flex gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const label = String(new FormData(e.currentTarget).get("label") ?? "").trim();
                            if (label.length < 2) return;
                            setRenaming(null);
                            void run(() => api(`/admin/cvs/${cv.id}`, { method: "PATCH", json: { label } }), "Renamed");
                          }}
                        >
                          <input name="label" defaultValue={cv.label} autoFocus maxLength={80} aria-label="CV name" className={cn(inputClass, "py-1.5")} />
                          <Button size="sm" type="submit" variant="primary">
                            Save
                          </Button>
                          <Button size="sm" onClick={() => setRenaming(null)}>
                            Cancel
                          </Button>
                        </form>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display font-bold">{cv.label}</h2>
                          {cv.published && <Badge tone="green">Published</Badge>}
                        </div>
                      )}
                      <p className="mt-1 truncate font-mono text-[0.68rem] text-text-3">
                        {cv.fileName} · {formatBytes(cv.size)} · uploaded {formatDate(cv.uploadedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setPreviewId(previewId === cv.id ? null : cv.id)} aria-expanded={previewId === cv.id}>
                        {previewId === cv.id ? "Close preview" : "Preview"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setRenaming(cv.id)}>
                        Rename
                      </Button>
                      {cv.published ? (
                        <Button size="sm" onClick={() => run(() => api(`/admin/cvs/${cv.id}/unpublish`, { method: "POST" }), "CV unpublished — no CV on the site now")}>
                          Unpublish
                        </Button>
                      ) : (
                        <Button size="sm" variant="primary" onClick={() => run(() => api(`/admin/cvs/${cv.id}/publish`, { method: "POST" }), `“${cv.label}” is now the public CV`)}>
                          Publish
                        </Button>
                      )}
                      <ConfirmButton
                        onConfirm={() =>
                          run(async () => {
                            await api(`/admin/cvs/${cv.id}`, { method: "DELETE" });
                            setData((l) => (l ?? []).filter((x) => x.id !== cv.id));
                          }, "CV deleted")
                        }
                      >
                        Delete
                      </ConfirmButton>
                    </div>
                  </div>
                  {previewId === cv.id && (
                    <iframe
                      src={`/backend/admin/cvs/${cv.id}/file`}
                      title={`Preview of ${cv.label}`}
                      className="mt-4 h-[70vh] w-full rounded-[12px] border border-line bg-white"
                    />
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Uploader({ onUploaded }: { onUploaded: () => void }) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function choose(f: File | undefined) {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) return setProblem("Only PDF files can be uploaded.");
    if (f.size > MAX_BYTES) return setProblem("That file is larger than 10 MB.");
    setProblem(null);
    setFile(f);
    if (!label) setLabel(f.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "));
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    form.append("label", label.trim() || file.name);
    try {
      await api("/admin/cvs", { method: "POST", body: form });
      toast("CV uploaded — publish it when you're ready");
      setFile(null);
      setLabel("");
      if (inputRef.current) inputRef.current.value = "";
      onUploaded();
      refreshCounts();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={upload}>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          choose(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[16px] border border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-amber bg-amber/[0.05]" : "border-line-strong bg-card hover:border-amber/50",
        )}
      >
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
        <span className="font-display font-bold">{file ? file.name : "Drop a PDF here, or click to choose"}</span>
        <span className="text-sm text-text-3">{file ? formatBytes(file.size) : "PDF only · up to 10 MB"}</span>
      </label>
      {problem && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {problem}
        </p>
      )}
      {file && (
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Name (shown on the site with the download button)" className="flex-1">
            {(id) => <input id={id} value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Full-stack CV — Dec 2026" className={inputClass} />}
          </Field>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy && <Spinner />} Upload
          </Button>
        </div>
      )}
    </form>
  );
}
