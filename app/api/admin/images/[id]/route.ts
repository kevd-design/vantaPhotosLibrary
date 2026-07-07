import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { FLAG_REASONS } from "@/lib/manifest";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    categoryId?: string;
    slot?: string;
    searchTerm?: string;
    tier?: string;
    engine?: string;
    pexelsId?: string | null;
    creditBy?: string | null;
    creditByUrl?: string | null;
    creditUrl?: string | null;
    filePath?: string | null;
    sortOrder?: number;
    flagReason?: string | null;
  };

  if (body.flagReason !== undefined && body.flagReason !== null) {
    const known = FLAG_REASONS.some((r) => r.id === body.flagReason);
    if (!known) return NextResponse.json({ error: "Unknown flagReason" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (body.categoryId) data.categoryId = body.categoryId;
  if (typeof body.slot === "string" && body.slot.trim()) {
    data.slot = body.slot.trim();
    data.slug = slugify(body.slot.trim());
  }
  if (typeof body.searchTerm === "string") data.searchTerm = body.searchTerm.trim();
  if (body.tier === "A" || body.tier === "B") data.tier = body.tier;
  if (typeof body.engine === "string") data.engine = body.engine.trim() || "pexels";
  if (body.pexelsId !== undefined) data.pexelsId = body.pexelsId?.trim() || null;
  if (body.creditBy !== undefined) data.creditBy = body.creditBy?.trim() || null;
  if (body.creditByUrl !== undefined) data.creditByUrl = body.creditByUrl?.trim() || null;
  if (body.creditUrl !== undefined) data.creditUrl = body.creditUrl?.trim() || null;
  if (body.filePath !== undefined) data.filePath = body.filePath?.trim() || null;
  if (typeof body.sortOrder === "number") data.sortOrder = body.sortOrder;
  if (body.flagReason !== undefined) data.flagReason = body.flagReason;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    const image = await prisma.image.update({ where: { id }, data });
    return NextResponse.json({ image });
  } catch {
    return NextResponse.json({ error: "Image not found or slot conflicts within category" }, { status: 409 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await prisma.image.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}
