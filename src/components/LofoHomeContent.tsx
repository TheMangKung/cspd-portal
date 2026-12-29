import Link from "next/link";
import { PackageOpen, PlusCircle, Search } from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { getPlatformStats, queryItems, toPublicItem } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { LatestItemsCarousel } from "@/components/LatestItemsCarousel";
import { StatsBand } from "@/components/StatsBand";

export async function LofoHomeContent({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [stats, latestResult] = await Promise.all([
    getPlatformStats(),
    queryItems({ page: 1, limit: 8 }),
  ]);
  const latest = latestResult.items.map(toPublicItem);
  const headingText =
    locale === "th"
      ? `${SITE_CONFIG.brandShort} ${SITE_CONFIG.brandHighlightTh}`
      : `${SITE_CONFIG.brandShort} ${SITE_CONFIG.brandHighlightEn}`;

  return (
    <div>
      {/* HERO: Utilitarian Quick Search & Primary Action */}
      <section className="border-b border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            {headingText}
          </h1>
          <p className="mt-3.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto">
            {t.hero.subtitle}
          </p>

          <form
            action={`/lofo/${locale}/search`}
            method="GET"
            className="mt-7 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                name="q"
                placeholder={t.hero.quickSearchPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg text-sm font-semibold border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#1A1F33] text-slate-800 dark:text-slate-100 hover:border-[#5B3FA0] hover:text-[#5B3FA0] dark:hover:border-[#A78BFA] dark:hover:text-[#C4B5FD] transition-colors cursor-pointer shrink-0"
            >
              {t.hero.quickSearchBtn}
            </button>
            <Link
              href={`/lofo/${locale}/report`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white transition-colors shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              {t.hero.reportCta}
            </Link>
          </form>
        </div>
      </section>

      {/* LATEST REPORTS */}
      <section className="py-12 sm:py-14 bg-[#F8F7FB] dark:bg-[#0C0F1A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {t.home.latestTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.home.latestSub}
              </p>
            </div>
            <Link
              href={`/lofo/${locale}/search`}
              className="text-sm font-semibold text-[#5B3FA0] dark:text-[#C4B5FD] hover:underline"
            >
              {t.home.viewAll}
            </Link>
          </div>

          {latest.length > 0 ? (
            <LatestItemsCarousel items={latest} locale={locale} />
          ) : (
            <div className="rounded-xl border border-dashed border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] px-6 py-12 text-center">
              <PackageOpen className="w-9 h-9 mx-auto text-slate-400 mb-3" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.home.latestEmptyTitle}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {t.home.latestEmptySub}
              </p>
              <Link
                href={`/lofo/${locale}/report`}
                className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                {t.home.latestEmptyCta}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* COMPACT 3-STEP SEQUENCE */}
      <section className="py-12 border-t border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t.home.howItWorksTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.home.howItWorksSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              { num: "1", title: t.home.step1Title, desc: t.home.step1Desc },
              { num: "2", title: t.home.step2Title, desc: t.home.step2Desc },
              { num: "3", title: t.home.step3Title, desc: t.home.step3Desc },
            ].map((step) => (
              <div key={step.num} className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[#5B3FA0] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {step.num}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <StatsBand stats={stats} locale={locale} />
    </div>
  );
}
