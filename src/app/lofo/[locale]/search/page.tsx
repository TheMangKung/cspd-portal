import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPlatformStats, queryItems, toPublicItem } from "@/lib/db";
import { isValidLocale } from "@/lib/i18n";
import { SearchClient } from "@/components/SearchClient";
import { StatsBand } from "@/components/StatsBand";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const initial = await queryItems({ page: 1, limit: 12 });
  const stats = await getPlatformStats();

  return (
    <div>
      <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-slate-400">Loading search...</div>}>
        <SearchClient
          locale={locale}
          initialData={{
            ...initial,
            items: initial.items.map(toPublicItem),
          }}
        />
      </Suspense>
      <StatsBand stats={stats} locale={locale} />
    </div>
  );
}
