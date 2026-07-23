import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toManifestImage } from "@/lib/manifest";

// Public, read-only manifest. Other design systems fetch this as their
// single source of truth for categories + image records.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tier = searchParams.get("tier")?.toUpperCase();
  const categorySlug = searchParams.get("category");
  // Shape filters — a consumer asks for the shape its slot needs, not a specific
  // photo. ?orientation=portrait is the one that unblocks tall layouts.
  const orientation = searchParams.get("orientation")?.toLowerCase();
  const stage = searchParams.get("stage")?.toLowerCase();

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  const filteredCategories = categorySlug
    ? categories.filter((c) => c.slug === categorySlug)
    : categories;

  const images = filteredCategories.flatMap((category) =>
    category.images
      .filter((image) => !tier || image.tier === tier)
      .map((image) => toManifestImage({ ...image, category }))
      .filter((image) => !orientation || image.orientation === orientation)
      .filter((image) => !stage || image.stage === stage)
  );

  const allImages = categories.flatMap((c) => c.images);

  return NextResponse.json(
    {
      generatedAt: new Date().toISOString(),
      counts: {
        total: allImages.length,
        categories: categories.length,
        tierA: allImages.filter((i) => i.tier === "A").length,
        tierB: allImages.filter((i) => i.tier === "B").length,
        // Coverage by shape. A consumer can see at a glance whether the library
        // can actually serve a portrait slot before it asks for one.
        landscape: allImages.filter((i) => i.orientation === "landscape").length,
        portrait: allImages.filter((i) => i.orientation === "portrait").length,
        square: allImages.filter((i) => i.orientation === "square").length,
      },
      categories: filteredCategories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        sortOrder: c.sortOrder,
        imageCount: c.images.length,
      })),
      images,
    },
    {
      headers: {
        // Public consumers can cache this briefly at the edge; tune as needed.
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        // Public read-only feed — other design systems fetch this directly from the browser.
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
