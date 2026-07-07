import type { ImageRow } from "./types";

export const FLAG_REASONS = [
  { id: "wont-display", label: "Won't display" },
  { id: "wrong-subject", label: "Wrong subject" },
  { id: "bad-photo", label: "Bad photo" },
  { id: "duplicate", label: "Duplicate" },
] as const;

export function flagLabel(id: string | null): string | null {
  if (!id) return null;
  return FLAG_REASONS.find((r) => r.id === id)?.label ?? id;
}

export function pexelsThumb(id: string, w = 400): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

export function pexelsSearch(q: string): string {
  return `https://www.pexels.com/search/${encodeURIComponent(q)}/`;
}

export function fileOf(categorySlug: string, image: ImageRow): string {
  return image.filePath || `assets/photos/${categorySlug}/${image.slug}.jpg`;
}

export function sourceOf(image: ImageRow): string {
  if (image.tier === "A" && image.engine === "pexels") {
    return image.creditUrl || (image.pexelsId ? `https://www.pexels.com/photo/${image.pexelsId}/` : "");
  }
  return pexelsSearch(image.searchTerm);
}

export function licenseOf(image: ImageRow): string {
  return image.tier === "A"
    ? "Pexels — free for commercial use, no attribution"
    : "To source — Pexels / Unsplash (free, commercial) or client's own photo";
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
