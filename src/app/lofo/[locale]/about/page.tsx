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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {t.about.title}
          </h1>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
            {t.about.subtitle}
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-lg">
            <ShieldCheck className="w-5 h-5" />
            <h2>{t.about.missionTitle}</h2>
          </div>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {t.about.missionBody}
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.about.processTitle}
          </h2>
          <div className="space-y-3">
            {t.about.processSteps.map((st, i) => (
              <div
                key={st.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 flex items-start gap-4"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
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

        <section className="rounded-2xl border border-emerald-300/70 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-lg">
            <Lock className="w-5 h-5" />
            <h2>{t.about.privacyTitle}</h2>
          </div>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {t.about.privacyBody}
          </p>
        </section>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/lofo/${locale}/search`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Search className="w-4 h-4" />
            {t.hero.searchCta}
          </Link>
          <Link
            href={`/lofo/${locale}/report`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white hover:border-blue-500"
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
