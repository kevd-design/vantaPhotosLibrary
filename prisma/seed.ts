import { PrismaClient } from "@prisma/client";
import { slugify } from "../lib/slug";
import { orientationOf } from "../lib/manifest";
import seedData from "./seed-data.json";

const prisma = new PrismaClient();

type SeedRecord = {
  cat: string;
  slot: string;
  q: string;
  tier: string;
  engine: string;
  id?: string;
  credit?: { by: string; by_url: string; url: string };
  // Shape metadata (see prisma/schema.prisma). Optional so a hand-added record
  // without dimensions still seeds; orientation is derived when absent.
  w?: number;
  h?: number;
  orientation?: string;
  focal?: string;
  stage?: string;
};

async function main() {
  const records = seedData as SeedRecord[];

  const categoryOrder: string[] = [];
  for (const r of records) {
    if (!categoryOrder.includes(r.cat)) categoryOrder.push(r.cat);
  }

  const categoryIdByName = new Map<string, string>();

  for (let i = 0; i < categoryOrder.length; i++) {
    const name = categoryOrder[i];
    const category = await prisma.category.upsert({
      where: { name },
      update: { sortOrder: i },
      create: { name, slug: slugify(name), sortOrder: i },
    });
    categoryIdByName.set(name, category.id);
  }

  const sortOrderByCategory = new Map<string, number>();

  for (const r of records) {
    const categoryId = categoryIdByName.get(r.cat)!;
    const sortOrder = sortOrderByCategory.get(r.cat) ?? 0;
    sortOrderByCategory.set(r.cat, sortOrder + 1);

    await prisma.image.upsert({
      where: { categoryId_slug: { categoryId, slug: slugify(r.slot) } },
      update: {
        slot: r.slot,
        searchTerm: r.q,
        tier: r.tier,
        engine: r.engine,
        pexelsId: r.id ?? null,
        creditBy: r.credit?.by ?? null,
        creditByUrl: r.credit?.by_url ?? null,
        creditUrl: r.credit?.url ?? null,
        width: r.w ?? null,
        height: r.h ?? null,
        orientation: r.orientation ?? orientationOf(r.w ?? null, r.h ?? null),
        focal: r.focal ?? "center",
        stage: r.stage ?? null,
        sortOrder,
      },
      create: {
        categoryId,
        slot: r.slot,
        slug: slugify(r.slot),
        searchTerm: r.q,
        tier: r.tier,
        engine: r.engine,
        pexelsId: r.id ?? null,
        creditBy: r.credit?.by ?? null,
        creditByUrl: r.credit?.by_url ?? null,
        creditUrl: r.credit?.url ?? null,
        width: r.w ?? null,
        height: r.h ?? null,
        orientation: r.orientation ?? orientationOf(r.w ?? null, r.h ?? null),
        focal: r.focal ?? "center",
        stage: r.stage ?? null,
        sortOrder,
      },
    });
  }

  console.log(`Seeded ${categoryOrder.length} categories and ${records.length} images.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
