"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { CategoryRow, ImageFormValues } from "./types";
import { CategorySection } from "./CategorySection";
import { copyText } from "./helpers";
import { ExportPanel } from "./ExportPanel";

type Filter = "all" | "A" | "B" | "flag";

export function AdminBoard() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/data");
    const data = await res.json();
    setCategories(data.categories ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount
    load();
  }, [load]);

  const allImages = useMemo(() => categories.flatMap((c) => c.images), [categories]);
  const flaggedCount = allImages.filter((i) => i.flagReason).length;

  function matchesFilter(image: { tier: string; flagReason: string | null }) {
    if (filter === "A") return image.tier === "A";
    if (filter === "B") return image.tier === "B";
    if (filter === "flag") return !!image.flagReason;
    return true;
  }

  async function api(path: string, init?: RequestInit): Promise<{ error?: string }> {
    const res = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return { error: "Session expired" };
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { error: body.error || "Request failed" };
    return body;
  }

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await api("/api/admin/categories", { method: "POST", body: JSON.stringify({ name: newCategoryName }) });
    if (error) {
      setError(error);
      return;
    }
    setNewCategoryName("");
    setAddingCategory(false);
    load();
  }

  async function renameCategory(id: string, name: string) {
    const { error } = await api(`/api/admin/categories/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
    if (!error) load();
    return error;
  }

  async function deleteCategory(id: string) {
    const { error } = await api(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!error) load();
    return error;
  }

  async function createImage(categoryId: string, values: ImageFormValues) {
    const { error } = await api("/api/admin/images", { method: "POST", body: JSON.stringify({ categoryId, ...values }) });
    if (!error) load();
    return error;
  }

  async function updateImage(id: string, values: ImageFormValues) {
    const { error } = await api(`/api/admin/images/${id}`, { method: "PATCH", body: JSON.stringify(values) });
    if (!error) load();
    return error;
  }

  async function deleteImage(id: string) {
    await api(`/api/admin/images/${id}`, { method: "DELETE" });
    load();
  }

  async function flagImage(id: string, reason: string | null) {
    await api(`/api/admin/images/${id}`, { method: "PATCH", body: JSON.stringify({ flagReason: reason }) });
    load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  if (loading) {
    return <main className="p-10 text-sm text-neutral-500">Loading…</main>;
  }

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">Brand · Image Library</p>
          <h1 className="mt-1 text-3xl font-semibold uppercase tracking-tight">Admin</h1>
        </div>
        <button onClick={logout} className="h-fit rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-semibold dark:border-neutral-700">
          Sign out
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 border border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        <Stat label="Images" value={allImages.length} />
        <Stat label="Categories" value={categories.length} />
        <Stat label="Verified · A" value={allImages.filter((i) => i.tier === "A").length} />
        <Stat label="To source · B" value={allImages.filter((i) => i.tier === "B").length} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex border border-neutral-900 dark:border-white">
          {(
            [
              ["all", "All"],
              ["A", "Verified"],
              ["B", "Placeholders"],
              ["flag", flaggedCount ? `Flagged (${flaggedCount})` : "Flagged"],
            ] as [Filter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`border-l border-neutral-900 px-4 py-2 text-[11px] font-bold uppercase tracking-wide first:border-l-0 dark:border-white ${
                filter === key ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : ""
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {addingCategory ? (
          <form onSubmit={createCategory} className="flex items-center gap-2">
            <input
              autoFocus
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name"
              className="input"
            />
            <button type="submit" className="rounded-md bg-neutral-900 px-3 py-2 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">
              Add
            </button>
            <button type="button" onClick={() => setAddingCategory(false)} className="text-xs text-neutral-500">
              Cancel
            </button>
          </form>
        ) : (
          <button
            onClick={() => setAddingCategory(true)}
            className="rounded-md border border-neutral-900 px-4 py-2 text-xs font-bold uppercase hover:border-orange-500 hover:text-orange-600 dark:border-white"
          >
            + Add category
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-8 flex flex-col gap-8">
        {categories.map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            visibleImages={category.images.filter(matchesFilter)}
            onRenameCategory={(name) => renameCategory(category.id, name)}
            onDeleteCategory={() => deleteCategory(category.id)}
            onCreateImage={(values) => createImage(category.id, values)}
            onUpdateImage={(id, values) => updateImage(id, values)}
            onDeleteImage={deleteImage}
            onFlagImage={flagImage}
          />
        ))}
      </div>

      <ExportPanel categories={categories} filter={filter} />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-l border-neutral-200 p-4 first:border-l-0 dark:border-neutral-800">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">{label}</div>
    </div>
  );
}

export async function copyToClipboard(text: string) {
  return copyText(text);
}
