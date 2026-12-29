import {
  Archive,
  CheckCircle2,
  Clock,
  FileSearch,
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
      topBorder: "border-t-[#5B3FA0]",
    },
    {
      label: t.home.statReturned,
      value: stats.successfulReturns,
      icon: CheckCircle2,
      topBorder: "border-t-[#0F766E]",
    },
    {
      label: t.home.statActive,
      value: stats.activeCases,
      icon: Clock,
      topBorder: "border-t-amber-500",
    },
    {
      label: t.home.statLost,
      value: stats.lostItems,
      icon: FileSearch,
      topBorder: "border-t-[#C81E3A]",
    },
    {
      label: t.home.statFound,
      value: stats.foundItems,
      icon: PackageCheck,
      topBorder: "border-t-[#223B99]",
    },
  ];

  return (
    <section className="py-12 border-t border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#0C0F1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.home.statsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t.home.statsSub}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className={`rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] border-t-2 ${c.topBorder} bg-white dark:bg-[#141827] p-4 sm:p-5 flex flex-col gap-3`}
              >
                <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                <div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {c.value.toLocaleString()}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-0.5">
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
