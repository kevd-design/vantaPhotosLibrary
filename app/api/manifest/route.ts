import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toManifestImage } from "@/lib/manifest";

// Public, read-only manifest. Other design systems fetch this as their
// single source of truth for categories + image records.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tier = searchParams.get("tier")?.toUpperCase();
  const categorySlug = searchParams.get("category");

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
