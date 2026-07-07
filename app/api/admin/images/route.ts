import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    categoryId?: string;
    slot?: string;
    searchTerm?: string;
    tier?: string;
    engine?: string;
    pexelsId?: string;
    creditBy?: string;
    creditByUrl?: string;
    creditUrl?: string;
    filePath?: string;
  };

  const { categoryId, slot, searchTerm } = body;
  if (!categoryId || !slot?.trim() || !searchTerm?.trim()) {
    return NextResponse.json({ error: "categoryId, slot and searchTerm are required" }, { status: 400 });
  }
  const tier = body.tier === "B" ? "B" : "A";
  if (tier === "A" && !body.pexelsId?.trim()) {
    return NextResponse.json({ error: "pexelsId is required for tier A images" }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const maxSort = await prisma.image.aggregate({ where: { categoryId }, _max: { sortOrder: true } });

  try {
    const image = await prisma.image.create({
      data: {
        categoryId,
        slot: slot.trim(),
        slug: slugify(slot.trim()),
        searchTerm: searchTerm.trim(),
        tier,
        engine: body.engine?.trim() || "pexels",
        pexelsId: body.pexelsId?.trim() || null,
        creditBy: body.creditBy?.trim() || null,
        creditByUrl: body.creditByUrl?.trim() || null,
        creditUrl: body.creditUrl?.trim() || null,
        filePath: body.filePath?.trim() || null,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
      },
    });
    return NextResponse.json({ image }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "An image with that slot already exists in this category" }, { status: 409 });
  }
}
