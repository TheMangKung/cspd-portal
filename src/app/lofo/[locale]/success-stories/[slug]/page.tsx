import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Tag } from "lucide-react";
import { getStoryBySlug } from "@/lib/db";
import { getDictionary, isValidLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const story = getStoryBySlug(slug);
  if (!story) notFound();

  const t = getDictionary(locale);
  const title = locale === "th" ? story.titleTh : story.titleEn;
  const body = locale === "th" ? story.bodyTh : story.bodyEn;
  const location = locale === "th" ? story.locationTh : story.locationEn;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href={`/lofo/${locale}/success-stories`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.stories.backToStories}
      </Link>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-3">
        <span className="inline-flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {story.storyDate}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-blue-500" />
          {location}
        </span>
      </div>

      <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
        {title}
      </h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {story.tags.map((tag) => (
          <Link
            key={tag}
            href={`/lofo/${locale}/success-stories?tag=${encodeURIComponent(tag)}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-blue-500"
          >
            <Tag className="w-3 h-3" />
            {tag}
          </Link>
        ))}
      </div>

      {/* Images */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {story.images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className={`rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 ${
              story.images.length === 1 ? "sm:col-span-2 aspect-[16/9]" : "aspect-[16/10]"
            }`}
          >
            <img src={url} alt={title} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      {/* Story Body */}
      <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-4">
        {body.split(/\n+/).map((para, i) => (
          <p
            key={i}
            className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            {para}
          </p>
        ))}
      </div>
    </article>
  );
}
