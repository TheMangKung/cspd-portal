import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";
import { ReportWizard } from "@/components/ReportWizard";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return <ReportWizard locale={locale} />;
}
