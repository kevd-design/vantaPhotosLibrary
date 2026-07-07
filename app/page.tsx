import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categoryCount, imageCount, tierACount] = await Promise.all([
    prisma.category.count(),
    prisma.image.count(),
    prisma.image.count({ where: { tier: "A" } }),
  ]);

  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
          Design system · Image library
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Vanta Image Library</h1>
        <p className="mt-4 max-w-xl text-neutral-600 dark:text-neutral-400">
          The single source of truth for photography across every Vanta design system &mdash;
          organised by service area, with verified stock photos and to-source placeholders.
          Every downstream design system pulls the same manifest, so updating a category or photo
          here updates it everywhere.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 border border-neutral-200 dark:border-neutral-800">
        <Stat label="Images" value={imageCount} />
        <Stat label="Categories" value={categoryCount} />
        <Stat label="Verified" value={tierACount} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-white dark:text-neutral-900"
        >
          Open admin
        </Link>
        <Link
          href="/api/manifest"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-semibold hover:border-orange-500 hover:text-orange-600 dark:border-neutral-700"
        >
          View public manifest &rarr;
        </Link>
      </div>

      <p className="text-xs text-neutral-500">
        Consumers fetch <code className="font-mono">/api/manifest</code> (optionally{" "}
        <code className="font-mono">?tier=A</code> or <code className="font-mono">?category=slug</code>) for a
        read-only, always-current JSON feed.
      </p>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-l border-neutral-200 p-4 first:border-l-0 dark:border-neutral-800">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">{label}</div>
    </div>
  );
}
