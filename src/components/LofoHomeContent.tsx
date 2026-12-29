import Link from "next/link";
import {
  Building2,
  Camera,
  CheckCircle2,
  Hand,
  HeartHandshake,
  KeyRound,
  Lock,
  PlusCircle,
  Search,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { getPlatformStats, getStories, queryItems, toPublicItem } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { LatestItemsCarousel } from "@/components/LatestItemsCarousel";
import { StatsBand } from "@/components/StatsBand";

export function LofoHomeContent({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const stats = getPlatformStats();
  const latest = queryItems({ page: 1, limit: 8 }).items.map(toPublicItem);
  const stories = getStories().slice(0, 3);

  const unitToneMap = {
    blue: "border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-950/25 text-blue-700 dark:text-blue-300",
    emerald:
      "border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-700 dark:text-emerald-300",
    amber:
      "border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/25 text-amber-700 dark:text-amber-300",
    sky: "border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/25 text-sky-700 dark:text-sky-300",
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="thai-lattice-bg border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-slate-100/90 via-white to-slate-50 dark:from-[#040c1f] dark:via-[#020617] dark:to-[#020617]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {SITE_CONFIG.brandShort}{" "}
              <span className="text-blue-600 dark:text-blue-400">
                {locale === "th"
                  ? SITE_CONFIG.brandHighlightTh
                  : SITE_CONFIG.brandHighlightEn}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {t.hero.subtitle}
            </p>

            {/* Primary Dual CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href={`/lofo/${locale}/search`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-base font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 transition-colors"
              >
                <Search className="w-5 h-5" />
                {t.hero.searchCta}
              </Link>

              <Link
                href={`/lofo/${locale}/report`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-base font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <PlusCircle className="w-5 h-5" />
                {t.hero.reportCta}
              </Link>
            </div>
          </div>

          {/* 3 Colored Feature Highlight Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/20 p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-4">
                <Hand className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.hero.feature1Title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.hero.feature1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/80 dark:bg-blue-950/20 p-6">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.hero.feature2Title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.hero.feature2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/20 p-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center mb-4">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.hero.feature3Title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.hero.feature3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 bg-white dark:bg-[#020617]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t.home.howItWorksTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {t.home.howItWorksSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { num: "1", icon: Camera, title: t.home.step1Title, desc: t.home.step1Desc },
              { num: "2", icon: Search, title: t.home.step2Title, desc: t.home.step2Desc },
              { num: "3", icon: CheckCircle2, title: t.home.step3Title, desc: t.home.step3Desc },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a] p-6 relative"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center">
                      {s.num}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="py-14 border-y border-slate-200/80 dark:border-slate-800/80 bg-slate-100/60 dark:bg-[#0b1224]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t.home.unitsTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {t.home.unitsSub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SITE_CONFIG.coordinationUnits.map((unit) => {
              const Icon =
                unit.abbr === "KEEP"
                  ? Hand
                  : unit.abbr === "PRIV"
                    ? Lock
                    : unit.abbr === "UNIT"
                      ? Building2
                      : KeyRound;
              return (
                <div
                  key={unit.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 flex flex-col items-center text-center"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center font-extrabold text-sm mb-3.5 ${unitToneMap[unit.tone]}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {locale === "th" ? unit.nameTh : unit.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {locale === "th" ? unit.roleTh : unit.roleEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LATEST ITEMS CAROUSEL */}
      <section className="py-16 bg-white dark:bg-[#020617]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {t.home.latestTitle}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                {t.home.latestSub}
              </p>
            </div>
            <Link
              href={`/lofo/${locale}/search`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {t.home.viewAll}
            </Link>
          </div>

          <LatestItemsCarousel items={latest} locale={locale} />
        </div>
      </section>

      {/* RECENT SUCCESS STORIES PREVIEW */}
      {stories.length > 0 && (
        <section className="py-16 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#070f20]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {t.home.storiesPreviewTitle}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  {t.home.storiesPreviewSub}
                </p>
              </div>
              <Link
                href={`/lofo/${locale}/success-stories`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <HeartHandshake className="w-4 h-4" />
                {t.home.allStories}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stories.map((st) => (
                <article
                  key={st.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/lofo/${locale}/success-stories/${st.slug}`}
                    className="aspect-[16/10] bg-slate-950 block overflow-hidden"
                  >
                    <img
                      src={st.images[0] || "/sample-items/story-handover.svg"}
                      alt={locale === "th" ? st.titleTh : st.titleEn}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {st.storyDate}
                    </span>
                    <Link
                      href={`/lofo/${locale}/success-stories/${st.slug}`}
                      className="mt-1.5 text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2"
                    >
                      {locale === "th" ? st.titleTh : st.titleEn}
                    </Link>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {locale === "th" ? st.summaryTh : st.summaryEn}
                    </p>
                    <Link
                      href={`/lofo/${locale}/success-stories/${st.slug}`}
                      className="mt-auto pt-4 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {t.home.readStory}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LIVE PLATFORM STATISTICS BAND */}
      <StatsBand stats={stats} locale={locale} />
    </div>
  );
}
