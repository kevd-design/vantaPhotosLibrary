"use client";

import { useState } from "react";
import type { CategoryRow, ImageRow, ImageFormValues } from "./types";
import { emptyImageForm } from "./types";
import { ImageCard } from "./ImageCard";
import { ImageFormModal } from "./ImageFormModal";

export function CategorySection({
  category,
  visibleImages,
  onRenameCategory,
  onDeleteCategory,
  onCreateImage,
  onUpdateImage,
  onDeleteImage,
  onFlagImage,
}: {
  category: CategoryRow;
  visibleImages: ImageRow[];
  onRenameCategory: (name: string) => Promise<string | void>;
  onDeleteCategory: () => Promise<string | void>;
  onCreateImage: (values: ImageFormValues) => Promise<string | void>;
  onUpdateImage: (id: string, values: ImageFormValues) => Promise<string | void>;
  onDeleteImage: (id: string) => void;
  onFlagImage: (id: string, reason: string | null) => void;
  }) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(category.name);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<ImageRow | null>(null);

  if (visibleImages.length === 0) return null;

  const verifiedCount = category.images.filter((i) => i.tier === "A").length;

  return (
    <section id={`cat-${category.slug}`} className="pt-2">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-neutral-900 pb-2.5 dark:border-white">
        {renaming ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const err = await onRenameCategory(name);
              if (!err) setRenaming(false);
            }}
            className="flex items-center gap-2"
          >
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
            <button type="submit" className="text-xs font-semibold text-orange-600">
              Save
            </button>
            <button type="button" onClick={() => setRenaming(false)} className="text-xs text-neutral-500">
              Cancel
            </button>
          </form>
        ) : (
          <h2 className="text-2xl font-semibold uppercase tracking-tight">{category.name}</h2>
        )}
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-neutral-500">
            {category.images.length} images{verifiedCount ? ` · ${verifiedCount} verified` : ""}
          </span>
          {!renaming && (
            <button onClick={() => setRenaming(true)} className="text-[11px] font-semibold text-neutral-500 hover:text-orange-600">
              Rename
            </button>
          )}
          <button
            onClick={async () => {
              if (!confirm(`Delete category "${category.name}" and all ${category.images.length} of its images?`)) return;
              await onDeleteCategory();
            }}
            className="text-[11px] font-semibold text-red-600 hover:text-red-500"
          >
            Delete category
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {visibleImages.map((image) => (
          <ImageCard
            key={image.id}
            image={image}
            categorySlug={category.slug}
            onFlag={(reason) => onFlagImage(image.id, reason)}
            onEdit={() => setEditing(image)}
            onDelete={() => {
              if (confirm(`Delete "${image.slot}"?`)) onDeleteImage(image.id);
            }}
          />
        ))}
        <button
          onClick={() => setAdding(true)}
          className="flex min-h-[200px] flex-col items-center justify-center gap-1 border border-dashed border-neutral-300 text-sm font-semibold text-neutral-500 hover:border-orange-500 hover:text-orange-600 dark:border-neutral-700"
        >
          <span className="text-2xl leading-none">+</span>
          Add image
        </button>
      </div>

      {adding && (
        <ImageFormModal
          title={`Add image — ${category.name}`}
          initial={emptyImageForm}
          onCancel={() => setAdding(false)}
          onSubmit={async (values) => {
            const err = await onCreateImage(values);
            if (!err) setAdding(false);
            return err;
          }}
        />
      )}
      {editing && (
        <ImageFormModal
          title={`Edit — ${editing.slot}`}
          initial={{
            slot: editing.slot,
            searchTerm: editing.searchTerm,
            tier: editing.tier,
            pexelsId: editing.pexelsId ?? "",
            creditBy: editing.creditBy ?? "",
            creditByUrl: editing.creditByUrl ?? "",
            creditUrl: editing.creditUrl ?? "",
            filePath: editing.filePath ?? "",
          }}
          onCancel={() => setEditing(null)}
          onSubmit={async (values) => {
            const err = await onUpdateImage(editing.id, values);
            if (!err) setEditing(null);
            return err;
          }}
        />
      )}
    </section>
  );
}
