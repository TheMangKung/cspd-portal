"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PlusCircle,
  Radio,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { CATEGORY_GROUPS, getSubCategoryLabel } from "@/lib/categories";
import type { PublicItemRecord } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { ItemCard } from "@/components/ItemCard";

interface SearchResponse {
  items: PublicItemRecord[];
  total: number;
  page: number;
  totalPages: number;
}

export function SearchClient({
  locale,
  initialData,
}: {
  locale: Locale;
  initialData: SearchResponse;
}) {
  const t = getDictionary(locale);
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get("q") || "");
  const [statusFilter, setStatusFilter] = useState(sp.get("filter") || "all");
  const [zone, setZone] = useState(sp.get("zone") || "all");
  const [location, setLocation] = useState(sp.get("location") || "");
  const [fromDate, setFromDate] = useState(sp.get("from") || "");
  const [toDate, setToDate] = useState(sp.get("to") || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    (sp.get("categories") || "").split(",").filter(Boolean)
  );
  const [onlyTrackable, setOnlyTrackable] = useState(sp.get("trackable") === "1");
  const [page, setPage] = useState(Number(sp.get("page")) || 1);

  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(
      sp.get("from") ||
        sp.get("to") ||
        sp.get("categories") ||
        sp.get("trackable") === "1"
    )
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    documents: true,
    electronics: true,
  });

  const [data, setData] = useState<SearchResponse>(initialData);
  const [loading, setLoading] = useState(false);

  const buildQueryParams = useCallback(
    (targetPage: number) => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter === "lost" || statusFilter === "found") {
        params.set("type", statusFilter);
        params.set("status", "active");
      } else if (statusFilter === "returned") {
        params.set("status", "returned");
      }
      if (zone && zone !== "all") params.set("zone", zone);
      if (location.trim()) params.set("location", location.trim());
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (selectedCategories.length > 0) {
        params.set("categories", selectedCategories.join(","));
      }
      if (onlyTrackable) params.set("trackable", "1");
      params.set("page", String(targetPage));
      params.set("limit", "12");
      return params;
    },
    [q, statusFilter, zone, location, fromDate, toDate, selectedCategories, onlyTrackable]
  );

  const fetchItems = useCallback(
    async (targetPage: number, updateUrl = true) => {
      setLoading(true);
      try {
        const apiParams = buildQueryParams(targetPage);
        const res = await fetch(`/api/items?${apiParams.toString()}`);
        const json = (await res.json()) as SearchResponse;
        setData(json);
        setPage(targetPage);

        if (updateUrl) {
          const urlParams = new URLSearchParams();
          if (q.trim()) urlParams.set("q", q.trim());
          if (statusFilter !== "all") urlParams.set("filter", statusFilter);
          if (zone !== "all") urlParams.set("zone", zone);
          if (location.trim()) urlParams.set("location", location.trim());
          if (fromDate) urlParams.set("from", fromDate);
          if (toDate) urlParams.set("to", toDate);
          if (selectedCategories.length > 0) {
            urlParams.set("categories", selectedCategories.join(","));
          }
          if (onlyTrackable) urlParams.set("trackable", "1");
          if (targetPage > 1) urlParams.set("page", String(targetPage));
          const qs = urlParams.toString();
          router.replace(qs ? `/lofo/${locale}/search?${qs}` : `/lofo/${locale}/search`, {
            scroll: false,
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [
      buildQueryParams,
      fromDate,
      locale,
      location,
      onlyTrackable,
      q,
      router,
      selectedCategories,
      statusFilter,
      toDate,
      zone,
    ]
  );

  // If URL had query params on initial mount, fetch filtered results
  useEffect(() => {
    if (sp.toString()) {
      void fetchItems(Number(sp.get("page")) || 1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPresetDays = (days: number) => {
    const now = new Date();
    const start = new Date(now.getTime() - days * 86400000);
    setFromDate(start.toISOString().slice(0, 10));
    setToDate(now.toISOString().slice(0, 10));
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const clearAll = async () => {
    setQ("");
    setStatusFilter("all");
    setZone("all");
    setLocation("");
    setFromDate("");
    setToDate("");
    setSelectedCategories([]);
    setOnlyTrackable(false);
    setLoading(true);
    try {
      const res = await fetch("/api/items?page=1&limit=12");
      const json = (await res.json()) as SearchResponse;
      setData(json);
      setPage(1);
      router.replace(`/lofo/${locale}/search`, { scroll: false });
    } finally {
      setLoading(false);
    }
  };

  const hasActiveFilters = Boolean(
    q.trim() ||
      statusFilter !== "all" ||
      zone !== "all" ||
      location.trim() ||
      fromDate ||
      toDate ||
      selectedCategories.length > 0 ||
      onlyTrackable
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t.search.title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.search.subtitle}
          </p>
        </div>

        <Link
          href={`/lofo/${locale}/report`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          {t.nav.report}
        </Link>
      </div>

      {/* Filter Panel */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void fetchItems(1);
        }}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 sm:p-6 shadow-sm mb-8 space-y-4"
      >
        {/* Simple Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search.keywordPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={t.search.statusLabel}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t.search.statusAll}</option>
              <option value="lost">{t.search.statusLost}</option>
              <option value="found">{t.search.statusFound}</option>
              <option value="returned">{t.search.statusReturned}</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              aria-label={t.search.zoneFilter}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t.search.allZones}</option>
              {SITE_CONFIG.defaultZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {locale === "th" ? z.th : z.en}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                showAdvanced
                  ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                  : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="truncate">
                {showAdvanced ? t.search.hideAdvanced : t.search.advancedToggle}
              </span>
            </button>
          </div>
        </div>

        {/* Advanced Drawer */}
        {showAdvanced && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.search.locationPlaceholder}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.search.locationPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.search.dateRange}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    aria-label={t.search.fromDate}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                  />
                  <span className="text-slate-400 text-sm">–</span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    aria-label={t.search.toDate}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: t.search.today, days: 0 },
                      { label: t.search.last7Days, days: 7 },
                      { label: t.search.last30Days, days: 30 },
                      { label: t.search.lastYear, days: 365 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyPresetDays(preset.days)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Electronic tracking toggle */}
            <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyTrackable}
                onChange={(e) => setOnlyTrackable(e.target.checked)}
                className="rounded border-slate-400 text-blue-600 focus:ring-blue-500"
              />
              <Radio className="w-4 h-4 text-sky-500" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.search.onlyTrackable}
              </span>
            </label>

            {/* 8 Collapsible Category Accordions */}
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                {t.search.itemTypes}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {CATEGORY_GROUPS.map((group) => {
                  const open = Boolean(openGroups[group.id]);
                  const count = group.items.filter((i) =>
                    selectedCategories.includes(i.id)
                  ).length;

                  return (
                    <div
                      key={group.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenGroups((prev) => ({ ...prev, [group.id]: !open }))
                        }
                        className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-50 dark:bg-slate-900/70 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <span>{group.emoji}</span>
                          <span>{locale === "th" ? group.th : group.en}</span>
                          {count > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-blue-600 text-white">
                              {count}
                            </span>
                          )}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {open && (
                        <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {group.items.map((sub) => {
                            const checked = selectedCategories.includes(sub.id);
                            return (
                              <label
                                key={sub.id}
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer ${
                                  checked
                                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-200 font-semibold"
                                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCategory(sub.id)}
                                  className="rounded border-slate-400 text-blue-600"
                                />
                                <span>{locale === "th" ? sub.th : sub.en}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {selectedCategories.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => toggleCategory(id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-500/40 cursor-pointer"
              >
                <span>{getSubCategoryLabel(id, locale)}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => void clearAll()}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.search.clearFilters}
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white shadow-sm cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {t.search.searchButton}
            </button>
          </div>
        </div>
      </form>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-5 text-sm text-slate-600 dark:text-slate-400">
        <span>
          {t.search.resultsCount}:{" "}
          <strong className="text-slate-900 dark:text-white tabular-nums">
            {data.total}
          </strong>
        </span>
        <span className="tabular-nums">
          {t.search.pageInfo} {page} / {data.totalPages}
        </span>
      </div>

      {/* Results Grid */}
      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center bg-white dark:bg-[#0f172a]">
          <Search className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.search.noResultsTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {t.search.noResultsDesc}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => void clearAll()}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {t.search.clearFilters}
              </button>
            )}
            <Link
              href={`/lofo/${locale}/report`}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <PlusCircle className="w-4 h-4" />
              {t.search.reportInstead}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.items.map((item) => (
              <ItemCard key={item.id} item={item} locale={locale} />
            ))}
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => void fetchItems(page - 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                {t.search.prevPage}
              </button>

              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void fetchItems(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold cursor-pointer ${
                    p === page
                      ? "bg-blue-600 text-white"
                      : "border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                disabled={page >= data.totalPages || loading}
                onClick={() => void fetchItems(page + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
              >
                {t.search.nextPage}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
