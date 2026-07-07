"use client";

import { useState } from "react";
import type { ImageFormValues } from "./types";

export function ImageFormModal({
  title,
  initial,
  onCancel,
  onSubmit,
}: {
  title: string;
  initial: ImageFormValues;
  onCancel: () => void;
  onSubmit: (values: ImageFormValues) => Promise<string | void>;
}) {
  const [values, setValues] = useState<ImageFormValues>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof ImageFormValues>(key: K, v: ImageFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const err = await onSubmit(values);
    setSaving(false);
    if (err) setError(err);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg bg-white p-5 dark:bg-neutral-900">
        <h2 className="text-lg font-semibold">{title}</h2>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <Field label="Slot name">
            <input
              required
              value={values.slot}
              onChange={(e) => set("slot", e.target.value)}
              className="input"
              placeholder="e.g. Cedar privacy fence"
            />
          </Field>
          <Field label="Search term">
            <input
              required
              value={values.searchTerm}
              onChange={(e) => set("searchTerm", e.target.value)}
              className="input"
              placeholder="e.g. cedar privacy fence"
            />
          </Field>
          <Field label="Tier">
            <select value={values.tier} onChange={(e) => set("tier", e.target.value as "A" | "B")} className="input">
              <option value="A">A — Verified (Pexels)</option>
              <option value="B">B — To source</option>
            </select>
          </Field>
          {values.tier === "A" && (
            <>
              <Field label="Pexels photo ID">
                <input
                  required={values.tier === "A"}
                  value={values.pexelsId}
                  onChange={(e) => set("pexelsId", e.target.value)}
                  className="input"
                  placeholder="e.g. 113726"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Photographer">
                  <input value={values.creditBy} onChange={(e) => set("creditBy", e.target.value)} className="input" />
                </Field>
                <Field label="Photographer URL">
                  <input value={values.creditByUrl} onChange={(e) => set("creditByUrl", e.target.value)} className="input" />
                </Field>
              </div>
              <Field label="Photo page URL">
                <input value={values.creditUrl} onChange={(e) => set("creditUrl", e.target.value)} className="input" />
              </Field>
            </>
          )}
          <Field label="File path override (optional)">
            <input
              value={values.filePath}
              onChange={(e) => set("filePath", e.target.value)}
              className="input"
              placeholder="assets/photos/.../custom.jpg"
            />
          </Field>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</span>
      {children}
    </label>
  );
}
