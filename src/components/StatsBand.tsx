import {
  Archive,
  CheckCircle2,
  Clock,
  FileSearch,
  HeartHandshake,
  PackageCheck,
} from "lucide-react";
import type { Locale } from "@/config/site";
import type { PlatformStats } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";

export function StatsBand({
  stats,
  locale,
}: {
  stats: PlatformStats;
  locale: Locale;
}) {
  const t = getDictionary(locale);

  const cards = [
    {
      label: t.home.statTotal,
      value: stats.totalCases,
      icon: Archive,
      accent: "text-blue-600 dark:text-blue-400",
      ring: "border-blue-200/80 dark:border-blue-500/25 bg-blue-50/50 dark:bg-blue-950/20",
    },
    {
      label: t.home.statReturned,
      value: stats.successfulReturns,
      icon: CheckCircle2,
      accent: "text-emerald-600 dark:text-emerald-400",
      ring: "border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-950/20",
    },
    {
      label: t.home.statActive,
      value: stats.activeCases,
      icon: Clock,
      accent: "text-amber-600 dark:text-amber-400",
      ring: "border-amber-200/80 dark:border-amber-500/25 bg-amber-50/50 dark:bg-amber-950/20",
    },
    {
      label: t.home.statLost,
      value: stats.lostItems,
      icon: FileSearch,
      accent: "text-rose-600 dark:text-rose-400",
      ring: "border-rose-200/80 dark:border-rose-500/25 bg-rose-50/50 dark:bg-rose-950/20",
    },
    {
      label: t.home.statFound,
      value: stats.foundItems,
      icon: PackageCheck,
      accent: "text-sky-600 dark:text-sky-400",
      ring: "border-sky-200/80 dark:border-sky-500/25 bg-sky-50/50 dark:bg-sky-950/20",
    },
    {
      label: t.home.statStories,
      value: stats.successStories,
      icon: HeartHandshake,
      accent: "text-fuchsia-600 dark:text-fuchsia-400",
      ring: "border-fuchsia-200/80 dark:border-fuchsia-500/25 bg-fuchsia-50/50 dark:bg-fuchsia-950/20",
    },
  ];

  return (
    <section className="py-16 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-100/60 dark:bg-[#0b1224]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.home.statsTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.home.statsSub}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className={`rounded-xl border p-5 flex flex-col justify-between ${c.ring}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className={`w-5 h-5 ${c.accent}`} />
                </div>
                <div>
                  <div className={`text-3xl font-extrabold tabular-nums ${c.accent}`}>
                    {c.value.toLocaleString()}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
                    {c.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
