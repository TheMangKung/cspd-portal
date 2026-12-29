import Link from "next/link";
import { Building2, Calendar, Hand, Lock, MapPin, Package, Radio } from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { getSubCategoryEmoji, getSubCategoryLabel } from "@/lib/categories";
import type { PublicItemRecord } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";

function formatDate(isoDate: string, locale: Locale): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return locale === "th" ? `${d}/${m}/${Number(y) + 543}` : `${d}/${m}/${y}`;
}

export function ItemCard({
  item,
  locale,
}: {
  item: PublicItemRecord;
  locale: Locale;
}) {
  const t = getDictionary(locale);
  const zoneObj = SITE_CONFIG.defaultZones.find((z) => z.id === item.zone);
  const zoneLabel = zoneObj
    ? locale === "th"
      ? zoneObj.th
      : zoneObj.en
    : item.zone;
  const cover = item.images[0] || "";
  const hasTracking = item.trackingService && item.trackingService !== "none";
  const isKeeper =
    item.status !== "returned" &&
    item.type === "found" &&
    item.custodyMode === "keeper";
  const isDeposited =
    item.status !== "returned" &&
    item.type === "found" &&
    item.custodyMode === "deposited";

  return (
    <article className="flex flex-col rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] shadow-sm hover:border-blue-500/60 transition-colors">
      {/* Thumbnail */}
      <Link
        href={`/lofo/${locale}/item/${item.slug}`}
        className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden block"
      >
        {cover ? (
          <img
            src={cover}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-800/70 text-slate-500">
            <Package className="w-10 h-10" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.status === "returned" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-sm">
              {t.badges.returned}
            </span>
          ) : item.type === "lost" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-600 text-white shadow-sm">
              {t.badges.lost}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-sm">
              {t.badges.found}
            </span>
          )}

          {isKeeper && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/85 text-amber-300 border border-amber-400/40">
              <Hand className="w-3 h-3" />
              {t.badges.keptWithFinder}
            </span>
          )}

          {isDeposited && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/85 text-blue-300 border border-blue-400/40">
              <Building2 className="w-3 h-3" />
              {t.badges.depositedAtUnit}
            </span>
          )}

          {hasTracking && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-950/85 text-sky-300 border border-sky-400/40">
              <Radio className="w-3 h-3" />
              {t.badges.trackable}
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <Link
          href={`/lofo/${locale}/item/${item.slug}`}
          className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          {item.title}
        </Link>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {/* Categories */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.categories.slice(0, 2).map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/70"
            >
              <span>{getSubCategoryEmoji(cat)}</span>
              <span>{getSubCategoryLabel(cat, locale)}</span>
            </span>
          ))}
          {item.categories.length > 2 && (
            <span className="px-2 py-0.5 rounded-md text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              +{item.categories.length - 2}
            </span>
          )}
        </div>

        {/* Location / Deposit Unit & Date */}
        <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          {item.type === "found" && item.custodyMode === "deposited" && item.depositUnit ? (
            <div className="flex items-start gap-1.5 text-blue-700 dark:text-blue-300 font-medium">
              <Building2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span className="line-clamp-1">{item.depositUnit}</span>
            </div>
          ) : (
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-blue-500" />
              <span className="line-clamp-1">
                {zoneLabel}
                {item.location ? ` — ${item.location}` : ""}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>{formatDate(item.eventDate, locale)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mb-3">
            <Lock
              className={`w-3 h-3 shrink-0 ${
                item.status === "returned" ? "text-emerald-500" : "text-amber-500"
              }`}
            />
            <span className="truncate">
              {item.status === "returned"
                ? t.badges.contactHiddenReturned
                : t.badges.contactProtected}
            </span>
          </div>
          <Link
            href={`/lofo/${locale}/item/${item.slug}`}
            className="w-full inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
          >
            {t.home.viewDetails}
          </Link>
        </div>
      </div>
    </article>
  );
}
