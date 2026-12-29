import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";
import { LofoHomeContent } from "@/components/LofoHomeContent";

export const dynamic = "force-dynamic";

export default async function LofoLocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  return <LofoHomeContent locale={locale} />;
}
