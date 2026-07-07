"use client";

import { useMemo, useState } from "react";
import type { CategoryRow } from "./types";
import { fileOf, sourceOf, licenseOf, flagLabel, pexelsThumb, copyText } from "./helpers";

type Tab = "json" | "csv" | "urls";

export function ExportPanel({ categories, filter }: { categories: CategoryRow[]; filter: string }) {
  const [tab, setTab] = useState<Tab>("json");
  const [copied, setCopied] = useState(false);

  const rows = useMemo(() => {
    return categories.flatMap((c) =>
      c.images
        .filter((i) => {
          if (filter === "A" || filter === "B") return i.tier === filter;
          if (filter === "flag") return !!i.flagReason;
          return true;
        })
        .map((i) => ({
          tier: i.tier,
          status: i.tier === "A" ? "ready" : "to source",
          category: c.name,
          slot: i.slot,
          file: fileOf(c.slug, i),
          url: i.tier === "A" && i.pexelsId ? pexelsThumb(i.pexelsId, 1200) : "",
          source: sourceOf(i),
          search: i.searchTerm,
          license: licenseOf(i),
          flag: flagLabel(i.flagReason) ?? "",
          photographer: i.creditBy ?? "",
          photographerUrl: i.creditByUrl ?? "",
          key: `${c.slug}/${i.slug}`,
        }))
    );
  }, [categories, filter]);

  const text = useMemo(() => {
    if (tab === "json") {
      const obj: Record<string, unknown> = {};
      rows.forEach((r) => {
        obj[r.key] = {
          tier: r.tier,
          status: r.status,
          category: r.category,
          slot: r.slot,
          file: r.file,
          url: r.url || null,
          source: r.source,
          search: r.search,
          license: r.license,
          flag: r.flag || null,
          credit: r.photographer ? { photographer: r.photographer, photographer_url: r.photographerUrl } : null,
        };
      });
      return JSON.stringify(obj, null, 2);
    }
    if (tab === "csv") {
      const header = ["tier", "status", "category", "slot", "file", "url", "source", "search", "flag", "photographer", "license"];
      const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const lines = [header.join(",")];
      rows.forEach((r) => {
        lines.push(
          [r.tier, r.status, r.category, r.slot, r.file, r.url, r.source, r.search, r.flag, r.photographer, r.license]
            .map((v) => escape(String(v)))
            .join(",")
        );
      });
      return lines.join("\n");
    }
    const urls = rows.filter((r) => r.url).map((r) => r.url);
    return urls.length ? urls.join("\n") : "# No direct-download URLs in this view.";
  }, [rows, tab]);

  return (
    <div className="mt-12 border border-neutral-200 dark:border-neutral-800">
      <div className="flex border-b border-neutral-200 dark:border-neutral-800">
        {(["json", "csv", "urls"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-r border-neutral-200 px-5 py-3 text-[11px] font-bold uppercase tracking-widest dark:border-neutral-800 ${
              tab === t ? "bg-white dark:bg-neutral-900" : "bg-neutral-50 text-neutral-500 dark:bg-neutral-950"
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
        <div className="flex flex-1 items-center justify-end px-4">
          <button
            onClick={() =>
              copyText(text).then((ok) => {
                setCopied(ok);
                setTimeout(() => setCopied(false), 1200);
              })
            }
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-semibold dark:border-neutral-700"
          >
            {copied ? "Copied ✓" : "Copy block"}
          </button>
        </div>
      </div>
      <pre className="max-h-[420px] overflow-auto bg-neutral-900 p-5 font-mono text-xs leading-relaxed text-neutral-200">{text}</pre>
    </div>
  );
}
