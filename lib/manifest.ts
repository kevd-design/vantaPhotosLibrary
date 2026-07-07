import type { Category, Image } from "@prisma/client";

export const FLAG_REASONS = [
  { id: "wont-display", label: "Won't display" },
  { id: "wrong-subject", label: "Wrong subject" },
  { id: "bad-photo", label: "Bad photo" },
  { id: "duplicate", label: "Duplicate" },
] as const;

export type FlagReasonId = (typeof FLAG_REASONS)[number]["id"];

export function flagLabel(id: string | null): string | null {
  if (!id) return null;
  return FLAG_REASONS.find((r) => r.id === id)?.label ?? id;
}

export function pexelsCDN(id: string, w: number): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

export function pexelsSearch(q: string): string {
  return `https://www.pexels.com/search/${encodeURIComponent(q)}/`;
}

export function fileOf(categorySlug: string, image: Pick<Image, "slug" | "filePath">): string {
  return image.filePath || `assets/photos/${categorySlug}/${image.slug}.jpg`;
}

export function urlOf(image: Pick<Image, "tier" | "engine" | "pexelsId">, w: number): string | null {
  if (image.tier === "A" && image.engine === "pexels" && image.pexelsId) {
    return pexelsCDN(image.pexelsId, w);
  }
  return null;
}

export function sourceOf(image: Pick<Image, "tier" | "engine" | "pexelsId" | "creditUrl" | "searchTerm">): string {
  if (image.tier === "A" && image.engine === "pexels") {
    return image.creditUrl || (image.pexelsId ? `https://www.pexels.com/photo/${image.pexelsId}/` : "");
  }
  return pexelsSearch(image.searchTerm);
}

export function licenseOf(image: Pick<Image, "tier">): string {
  return image.tier === "A"
    ? "Pexels — free for commercial use, no attribution"
    : "To source — Pexels / Unsplash (free, commercial) or client's own photo";
}

export type ManifestImage = {
  id: string;
  category: string;
  categorySlug: string;
  slot: string;
  slug: string;
  tier: string;
  engine: string;
  searchTerm: string;
  file: string;
  url: string | null;
  source: string;
  license: string;
  flag: string | null;
  credit: { photographer: string; photographerUrl: string | null; photoUrl: string | null } | null;
};

export function toManifestImage(image: Image & { category: Category }): ManifestImage {
  return {
    id: image.id,
    category: image.category.name,
    categorySlug: image.category.slug,
    slot: image.slot,
    slug: image.slug,
    tier: image.tier,
    engine: image.engine,
    searchTerm: image.searchTerm,
    file: fileOf(image.category.slug, image),
    url: urlOf(image, 1200),
    source: sourceOf(image),
    license: licenseOf(image),
    flag: flagLabel(image.flagReason),
    credit: image.creditBy
      ? { photographer: image.creditBy, photographerUrl: image.creditByUrl, photoUrl: image.creditUrl }
      : null,
  };
}
