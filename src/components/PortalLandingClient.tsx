"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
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
    <div className="min-h-screen flex flex-col bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Tier 1: Top Walailak Banner */}
      <div
        className="w-full bg-white dark:bg-[#0C0F1A] transition-colors"
        style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
      >
        <div className="max-w-[1280px] mx-auto px-3 py-[10px] flex items-center justify-center">
          <img
            src="/brand/wu-top-banner.png"
            alt="Walailak University"
            className="h-12 sm:h-16 md:h-[75px] w-auto max-w-full object-contain mx-auto dark:hidden"
          />
          <img
            src="/brand/wu-top-banner-dark.png"
            alt="Walailak University"
            className="h-12 sm:h-16 md:h-[75px] w-auto max-w-full object-contain mx-auto hidden dark:block"
          />
        </div>
      </div>

      {/* Tier 2: Official DSSD Contact Bar */}
      <div
        className="relative w-full bg-white dark:bg-[#0C0F1A] overflow-hidden transition-colors"
        style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
      >
        <div
          className="w-full min-h-[44px] flex items-center justify-center text-white opacity-[0.96]"
          style={{
            backgroundImage: "linear-gradient(119deg, #DF5CC7 0%, #223B99 36%)",
          }}
        >
          <div className="max-w-[1280px] w-full mx-auto px-4 py-[10px] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] font-medium leading-6">
            <a
              href={`tel:${SITE_CONFIG.supportPhone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <PhoneCall className="w-[18px] h-[18px] text-[#FFDF00] shrink-0" />
              <span>{SITE_CONFIG.wuSupportLabel}</span>
            </a>

            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Mail className="w-[18px] h-[18px] text-[#FFDF00] shrink-0" />
              <span>{SITE_CONFIG.contactEmail}</span>
            </a>

            <a
              href={SITE_CONFIG.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <FacebookIcon className="w-[18px] h-[18px] text-[#FFDF00] shrink-0" />
              <span>
                {isTh ? SITE_CONFIG.facebookLabelTh : SITE_CONFIG.facebookLabelEn}
              </span>
            </a>

            <a
              href={SITE_CONFIG.pdpaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <FileText className="w-[18px] h-[18px] text-[#FFDF00] shrink-0" />
              <span>PDPA</span>
            </a>
          </div>
        </div>
      </div>

      {/* Utility Bar */}
      <div className="border-b border-[#E5E2EE] dark:border-[#252A3D] bg-white/90 dark:bg-[#0C0F1A]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-end gap-2">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F3F1F8] dark:bg-[#141827]"
          >
            <button
              type="button"
              onClick={() => setLocale("th")}
              className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors cursor-pointer ${
                isTh
                  ? "bg-[#5B3FA0] text-white font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
              }`}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors cursor-pointer ${
                !isTh
                  ? "bg-[#5B3FA0] text-white font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#141827] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-[#5B3FA0]/60 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#5B3FA0]" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex items-center">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="text-center mb-10">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
              {isTh
                ? "ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์"
                : "Division of Student Support and Development"}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {isTh
                ? "บริการออนไลน์ที่เปิดให้บริการในขณะนี้"
                : "Online services currently available"}
            </p>
          </div>

          <Link
            href={isTh ? "/lofo" : "/lofo/en"}
            className="group block max-w-xl mx-auto rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 sm:p-7 hover:border-[#5B3FA0] dark:hover:border-[#A78BFA] transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#5B3FA0]/10 dark:bg-[#A78BFA]/15 text-[#5B3FA0] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
                <Search className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#5B3FA0] dark:group-hover:text-[#C4B5FD] transition-colors">
                    {isTh ? "LOFO ของหายได้คืน" : "LOFO Lost & Found"}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#0F766E]/10 text-[#0F766E] dark:bg-teal-500/15 dark:text-teal-300">
                    {isTh ? "เปิดให้บริการ" : "Active"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isTh
                    ? "ค้นหาและแจ้งของหายหรือของเก็บได้ภายในมหาวิทยาลัย ติดต่อกลับโดยตรงหรือระบุหน่วยงานที่นำไปฝากไว้"
                    : "Search and report lost or found items across campus. Contact directly or note the office holding the item."}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3FA0] dark:text-[#C4B5FD]">
                  <span>{isTh ? "เข้าใช้งานระบบ" : "Open service"}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
