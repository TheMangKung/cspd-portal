import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, HeartHandshake, MapPin, Tag } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { getPlatformStats, getStories } from "@/lib/db";
import { getDictionary, isValidLocale } from "@/lib/i18n";
import { StatsBand } from "@/components/StatsBand";

export const dynamic = "force-dynamic";

export default async function SuccessStoriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tag?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  if (!isValidLocale(locale)) notFound();

  const t = getDictionary(locale);
  const allStories = getStories();
  const activeTag = sp.tag || "";
  const stories = activeTag ? getStories(activeTag) : allStories;
  const stats = getPlatformStats();

  const tagSet = new Set<string>();
  for (const s of allStories) {
    for (const tag of s.tags) tagSet.add(tag);
  }
  const allTags = Array.from(tagSet);

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {t.stories.title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.stories.subtitle}
          </p>
        </div>

        {/* Tag Filter Chips */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <Link
              href={`/lofo/${locale}/success-stories`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                !activeTag
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              }`}
            >
              {t.stories.allTags}
            </Link>
            {allTags.map((tag) => (
              <Link
                key={tag}
                href={`/lofo/${locale}/success-stories?tag=${encodeURIComponent(tag)}`}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeTag === tag
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                }`}
              >
                <Tag className="w-3 h-3" />
                {tag}
              </Link>
            ))}
          </div>
        )}

        {/* Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stories.map((story) => (
            <article
              key={story.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] overflow-hidden flex flex-col shadow-sm hover:border-blue-500/60 transition-colors"
            >
              <Link
                href={`/lofo/${locale}/success-stories/${story.slug}`}
                className="aspect-[16/10] bg-slate-950 block overflow-hidden"
              >
                <img
                  src={story.images[0] || "/sample-items/story-handover.svg"}
                  alt={locale === "th" ? story.titleTh : story.titleEn}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {story.storyDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    {locale === "th" ? story.locationTh : story.locationEn}
                  </span>
                </div>

                <Link
                  href={`/lofo/${locale}/success-stories/${story.slug}`}
                  className="text-lg font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {locale === "th" ? story.titleTh : story.titleEn}
                </Link>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {locale === "th" ? story.summaryTh : story.summaryEn}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {story.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/lofo/${locale}/success-stories/${story.slug}`}
                  className="mt-auto pt-5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {t.home.readStory}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Share Your Story CTA */}
        <div className="mt-12 rounded-2xl border border-emerald-300/60 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <HeartHandshake className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.stories.ctaTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {t.stories.ctaDesc}
              </p>
            </div>
          </div>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shrink-0"
          >
            {t.stories.ctaBtn}
          </a>
        </div>
      </div>

      <StatsBand stats={stats} locale={locale} />
    </div>
  );
}
