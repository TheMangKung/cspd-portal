"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileText,
  Mail,
  Moon,
  PhoneCall,
  Search,
  Sun,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { useTheme } from "@/components/ThemeProvider";
import { Footer } from "@/components/Footer";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.75l.42-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.31 4c-2.46 0-4.14 1.5-4.14 4.26v2.34H7.4v3.2h2.77V22h3.33Z" />
    </svg>
  );
}

export function PortalLandingClient() {
  const [locale, setLocale] = useState<Locale>("th");
  const { theme, toggleTheme } = useTheme();
  const isTh = locale === "th";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Tier 1: Top Walailak Banner */}
      <div
        className="w-full bg-white dark:bg-[#020617] transition-colors"
        style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
      >
        <div className="max-w-[1280px] mx-auto px-3 py-[10px] flex items-center justify-center">
          <img
            src="/brand/wu-top-banner.png"
            alt="Walailak University — World University Rankings 1201+ | 6th in Thailand"
            className="h-12 sm:h-16 md:h-[75px] w-auto max-w-full object-contain mx-auto dark:hidden"
          />
          <img
            src="/brand/wu-top-banner-dark.png"
            alt="Walailak University — World University Rankings 1201+ | 6th in Thailand"
            className="h-12 sm:h-16 md:h-[75px] w-auto max-w-full object-contain mx-auto hidden dark:block"
          />
        </div>
      </div>

      {/* Tier 2: Official dssd.wu.ac.th Contact Gradient Bar */}
      <div
        className="relative w-full bg-white dark:bg-[#020617] overflow-hidden transition-colors"
        style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
      >
        <div
          className="w-full min-h-[44px] flex items-center justify-center text-white opacity-[0.95]"
          style={{
            backgroundImage: "linear-gradient(119deg, #DF5CC7 0%, #223B99 36%)",
          }}
        >
          <div className="max-w-[1280px] w-full mx-auto px-4 py-[10px] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] font-medium leading-6">
            <a
              href={`tel:${SITE_CONFIG.supportPhone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <PhoneCall className="w-[19px] h-[19px] text-[#FFDF00] shrink-0" />
              <span>{SITE_CONFIG.wuSupportLabel}</span>
            </a>

            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Mail className="w-[19px] h-[19px] text-[#FFDF00] shrink-0" />
              <span>{SITE_CONFIG.contactEmail}</span>
            </a>

            <a
              href={SITE_CONFIG.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <FacebookIcon className="w-[19px] h-[19px] text-[#FFDF00] shrink-0" />
              <span>
                {isTh ? SITE_CONFIG.facebookLabelTh : SITE_CONFIG.facebookLabelEn}
              </span>
            </a>

            <Link
              href={`/lofo/${locale}/privacy`}
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <FileText className="w-[19px] h-[19px] text-[#FFDF00] shrink-0" />
              <span>PDPA</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Compact Utility Bar (TH | EN + Theme Toggle) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#020617]/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-end gap-2">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setLocale("th")}
              className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors cursor-pointer ${
                isTh
                  ? "bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
              }`}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors cursor-pointer ${
                !isTh
                  ? "bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-blue-500/60 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>

      {/* Main Services Directory */}
      <main className="flex-1 thai-lattice-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              {isTh
                ? "ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์"
                : "Division of Student Support and Development"}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300">
              {isTh
                ? "บริการออนไลน์ที่เปิดให้บริการในขณะนี้"
                : "Currently available online services"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Active Service: LOFO Hub */}
            <Link
              href={isTh ? "/lofo" : "/lofo/en"}
              className="group rounded-2xl border border-blue-200 dark:border-blue-500/35 bg-white dark:bg-[#0f172a] p-6 sm:p-7 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Search className="w-6 h-6" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {isTh ? "เปิดให้บริการแล้ว" : "Available Now"}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {isTh ? "LOFO — ศูนย์แจ้งของหาย-เก็บได้" : "LOFO — Lost & Found Hub"}
                </h2>

                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isTh
                    ? "แจ้งของหายและของเก็บได้ออนไลน์ — เก็บของไว้กับตัวไม่เปิดเผยจุดเก็บ หรือระบุหน่วยงานที่นำไปฝากไว้ พร้อมเบอร์ติดต่อกลับและรหัสเปิด/ปิดเคสด้วยตัวเอง"
                    : "Report and search lost or found items online — keep found items privately with direct callback or log which unit holds them, with your own case passcode."}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400">
                <span>{isTh ? "เข้าสู่บริการ (/lofo)" : "Open Service (/lofo)"}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Coming Soon Placeholder */}
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700/80 bg-white/50 dark:bg-[#0b1224]/50 p-6 sm:p-7 flex flex-col items-center justify-center text-center min-h-[240px]">
              <div className="w-12 h-12 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-700 dark:text-slate-200">
                {isTh
                  ? "บริการอื่นๆ กำลังทยอยเปิดให้บริการ"
                  : "More online services coming soon"}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                {isTh
                  ? "หน้านี้จะรวบรวมบริการออนไลน์เพิ่มเติมของศูนย์ส่งเสริมและพัฒนานักศึกษาในอนาคต"
                  : "Additional digital services from the Division of Student Support and Development will appear here."}
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
