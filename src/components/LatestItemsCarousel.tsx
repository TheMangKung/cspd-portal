"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/config/site";
import type { PublicItemRecord } from "@/lib/db";
import { ItemCard } from "@/components/ItemCard";

export function LatestItemsCarousel({
  items,
  locale,
}: {
  items: PublicItemRecord[];
  locale: Locale;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const slide = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-end gap-2 mb-4">
        <button
          type="button"
          onClick={() => slide(-1)}
          aria-label="Scroll left"
          className="w-9 h-9 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-[#5B3FA0] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => slide(1)}
          aria-label="Scroll right"
          className="w-9 h-9 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-[#5B3FA0] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="w-[86vw] sm:w-[340px] lg:w-[360px] shrink-0 snap-start"
          >
            <ItemCard item={item} locale={locale} />
          </div>
        ))}
      </div>
    </div>
  );
}
