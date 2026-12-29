import { notFound } from "next/navigation";
import { getItemBySlug, toPublicItem } from "@/lib/db";
import { isValidLocale } from "@/lib/i18n";
import { ItemDetailClient } from "@/components/ItemDetailClient";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  if (!isValidLocale(locale)) notFound();

  const item = await getItemBySlug(slug);
  if (!item || item.status === "archived") notFound();

  return (
    <ItemDetailClient
      item={toPublicItem(item)}
      locale={locale}
      justCreated={sp.created === "1"}
    />
  );
}
