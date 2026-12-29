import Link from "next/link";
import { Building2, Calendar, Hand, Lock, MapPin, Package, Radio } from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { getSubCategoryLabel } from "@/lib/categories";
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
    <article className="flex flex-col rounded-xl overflow-hidden border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] hover:border-[#5B3FA0]/70 dark:hover:border-[#A78BFA]/60 transition-colors">
      <Link
        href={`/lofo/${locale}/item/${item.slug}`}
        className="relative aspect-[16/10] w-full bg-[#F3F1F8] dark:bg-[#1A1F33] overflow-hidden block"
      >
        {cover ? (
          <img
            src={cover}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <Package className="w-9 h-9" />
          </div>
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {item.status === "returned" ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0F766E] text-white">
              {t.badges.returned}
            </span>
          ) : item.type === "lost" ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#C81E3A] text-white">
              {t.badges.lost}
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0F766E] text-white">
              {t.badges.found}
            </span>
          )}

          {isKeeper && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-900/80 text-amber-200">
              <Hand className="w-3 h-3" />
              {t.badges.keptWithFinder}
            </span>
          )}

          {isDeposited && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#223B99] text-white">
              <Building2 className="w-3 h-3" />
              {t.badges.depositedAtUnit}
            </span>
          )}

          {hasTracking && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-900/80 text-slate-100">
              <Radio className="w-3 h-3" />
              {t.badges.trackable}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <Link
          href={`/lofo/${locale}/item/${item.slug}`}
          className="text-base font-semibold text-slate-900 dark:text-white line-clamp-2 hover:text-[#5B3FA0] dark:hover:text-[#C4B5FD] transition-colors"
        >
          {item.title}
        </Link>

        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {item.categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.categories.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="px-2 py-0.5 rounded text-xs bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-700 dark:text-slate-300 border border-[#E5E2EE] dark:border-[#252A3D]"
              >
                {getSubCategoryLabel(cat, locale)}
              </span>
            ))}
            {item.categories.length > 2 && (
              <span className="px-2 py-0.5 rounded text-xs bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-500 dark:text-slate-400">
                +{item.categories.length - 2}
              </span>
            )}
          </div>
        )}

        <div className="mt-3.5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
          {item.type === "found" && item.custodyMode === "deposited" && item.depositUnit ? (
            <div className="flex items-start gap-1.5 text-[#223B99] dark:text-[#A78BFA] font-medium">
              <Building2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span className="line-clamp-1">{item.depositUnit}</span>
            </div>
          ) : [zoneLabel, item.location].filter(Boolean).length > 0 ? (
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#5B3FA0] dark:text-[#A78BFA]" />
              <span className="line-clamp-1">
                {[zoneLabel, item.location].filter(Boolean).join(", ")}
              </span>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>{formatDate(item.eventDate, locale)}</span>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
            <Lock
              className={`w-3 h-3 shrink-0 ${
                item.status === "returned" ? "text-[#0F766E]" : "text-amber-600 dark:text-amber-400"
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
            className="w-full inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white transition-colors"
          >
            {t.home.viewDetails}
          </Link>
        </div>
      </div>
    </article>
  );
}
