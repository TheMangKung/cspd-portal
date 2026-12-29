import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock, PlusCircle, Search, ShieldCheck } from "lucide-react";
import { getPlatformStats } from "@/lib/db";
import { getDictionary, isValidLocale } from "@/lib/i18n";
import { StatsBand } from "@/components/StatsBand";

export const dynamic = "force-dynamic";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const t = getDictionary(locale);
  const stats = await getPlatformStats();

  return (
    <div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.about.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.about.subtitle}
          </p>
        </div>

        <section className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD] font-bold text-base">
            <ShieldCheck className="w-5 h-5" />
            <h2>{t.about.missionTitle}</h2>
          </div>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {t.about.missionBody}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.about.processTitle}
          </h2>
          <div className="divide-y divide-[#E5E2EE] dark:divide-[#252A3D] rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827]">
            {t.about.processSteps.map((st, i) => (
              <div key={st.title} className="p-5 flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[#5B3FA0] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {st.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {st.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F3EFFB] dark:bg-[#1A1F33] p-6 space-y-2">
          <div className="flex items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD] font-bold text-base">
            <Lock className="w-5 h-5" />
            <h2>{t.about.privacyTitle}</h2>
          </div>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {t.about.privacyBody}
          </p>
        </section>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/lofo/${locale}/search`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-slate-900 dark:text-white hover:border-[#5B3FA0]"
          >
            <Search className="w-4 h-4" />
            {t.search.searchButton}
          </Link>
          <Link
            href={`/lofo/${locale}/report`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white"
          >
            <PlusCircle className="w-4 h-4" />
            {t.hero.reportCta}
          </Link>
        </div>
      </div>

      <StatsBand stats={stats} locale={locale} />
    </div>
  );
}
