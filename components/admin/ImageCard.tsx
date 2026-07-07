"use client";

import { useState } from "react";
import type { ImageRow } from "./types";
import { FLAG_REASONS, fileOf, pexelsThumb, sourceOf, copyText } from "./helpers";

export function ImageCard({
  image,
  categorySlug,
  onFlag,
  onEdit,
  onDelete,
}: {
  image: ImageRow;
  categorySlug: string;
  onFlag: (reason: string | null) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const file = fileOf(categorySlug, image);
  const flagged = !!image.flagReason;

  return (
    <div
      className={`relative flex flex-col border bg-white dark:bg-neutral-900 ${
        flagged ? "border-orange-500 outline outline-2 -outline-offset-2 outline-orange-500" : "border-neutral-200 dark:border-neutral-800"
      }`}
    >
      <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-neutral-800">
        {image.tier === "A" && image.pexelsId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pexelsThumb(image.pexelsId)}
            alt={image.slot}
            className={`h-full w-full object-cover ${flagged ? "opacity-40" : ""}`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-3 text-center text-[10px] uppercase tracking-wide text-neutral-500">
            {image.searchTerm}
          </div>
        )}

        <button
          onClick={() => setMenuOpen((v) => !v)}
          title="Flag as wrong"
          className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center border border-neutral-300 bg-white/90 text-xs dark:border-neutral-700 dark:bg-neutral-900/90"
        >
          ⚑
        </button>
        <span className="absolute right-1.5 top-1.5 border border-neutral-300 bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase dark:border-neutral-700 dark:bg-neutral-900/90">
          {image.tier}
        </span>

        {flagged && (
          <div className="absolute inset-x-0 bottom-0 bg-orange-500 py-1 text-center font-mono text-[10px] uppercase tracking-wider text-neutral-900">
            {FLAG_REASONS.find((r) => r.id === image.flagReason)?.label ?? image.flagReason}
          </div>
        )}

        {menuOpen && (
          <div className="absolute left-1.5 top-8 z-10 flex min-w-[140px] flex-col bg-neutral-900 text-white shadow-lg">
            <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              Flag as wrong
            </div>
            {FLAG_REASONS.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  onFlag(image.flagReason === r.id ? null : r.id);
                  setMenuOpen(false);
                }}
                className={`border-t border-white/10 px-3 py-2 text-left text-xs font-semibold hover:bg-orange-600 ${
                  image.flagReason === r.id ? "text-orange-400" : ""
                }`}
              >
                {image.flagReason === r.id ? "✓ " : ""}
                {r.label}
              </button>
            ))}
            {flagged && (
              <button
                onClick={() => {
                  onFlag(null);
                  setMenuOpen(false);
                }}
                className="border-t border-white/20 px-3 py-2 text-left text-xs text-neutral-300 hover:bg-neutral-800"
              >
                Unflag
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="text-sm font-semibold leading-tight">{image.slot}</div>
        <div className="truncate border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono text-[10px] text-orange-700 dark:border-neutral-800 dark:bg-neutral-800 dark:text-orange-400">
          {file}
        </div>
        <div className="font-mono text-[10px] text-neutral-500">search: {image.searchTerm}</div>
        {image.creditBy && (
          <div className="font-mono text-[10px] text-neutral-500">
            credit:{" "}
            <a href={image.creditByUrl ?? undefined} target="_blank" rel="noopener" className="text-orange-600 hover:underline">
              {image.creditBy}
            </a>
          </div>
        )}

        <div className="mt-auto flex gap-1.5 pt-1">
          <button
            onClick={() => copyText(image.tier === "A" ? pexelsThumb(image.pexelsId ?? "", 1200) : file).then((ok) => {
              setCopied(ok);
              setTimeout(() => setCopied(false), 1200);
            })}
            className="flex-1 border border-neutral-900 bg-neutral-900 py-1.5 text-[10px] font-bold uppercase text-white hover:bg-orange-600 hover:border-orange-600 dark:border-white dark:bg-white dark:text-neutral-900"
          >
            {copied ? "Copied ✓" : image.tier === "A" ? "Copy URL" : "Copy path"}
          </button>
          <a
            href={sourceOf(image)}
            target="_blank"
            rel="noopener"
            className="flex-1 border border-neutral-900 py-1.5 text-center text-[10px] font-bold uppercase hover:border-orange-500 hover:text-orange-600 dark:border-white"
          >
            View →
          </a>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={onEdit}
            className="flex-1 border border-neutral-300 py-1.5 text-[10px] font-bold uppercase hover:border-orange-500 hover:text-orange-600 dark:border-neutral-700"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="flex-1 border border-neutral-300 py-1.5 text-[10px] font-bold uppercase text-red-600 hover:border-red-500 dark:border-neutral-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
