import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Full raw data (ids included) for the admin editing UI.
export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
  return NextResponse.json({ categories });
}
