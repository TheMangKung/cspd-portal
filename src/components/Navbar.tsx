"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  HeartHandshake,
  Home,
  Mail,
  Menu,
  Moon,
  PhoneCall,
  PlusCircle,
  Search,
  Sun,
  X,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { useTheme } from "@/components/ThemeProvider";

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

export function Navbar({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const pathname = usePathname() || "/lofo";
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Build exact TH/EN switch paths for /lofo, /lofo/th/..., and /lofo/en/...
  let thPath = "/lofo";
  let enPath = "/lofo/en";
  const subMatch = pathname.match(/^\/lofo\/(th|en)(\/.*)?$/);
  if (subMatch) {
    const rest = subMatch[2] || "";
    thPath = rest ? `/lofo/th${rest}` : "/lofo";
    enPath = rest ? `/lofo/en${rest}` : "/lofo/en";
  }

  const navLinks = [
    {
      href: locale === "th" ? "/lofo" : "/lofo/en",
      label: locale === "th" ? "หน้าหลัก" : "Home",
      icon: Home,
      exactHome: true,
    },
    {
      href: `/lofo/${locale}/search`,
      label: t.nav.search,
      icon: Search,
      exactHome: false,
    },
    {
      href: `/lofo/${locale}/report`,
      label: t.nav.report,
      icon: PlusCircle,
      exactHome: false,
    },
    {
      href: `/lofo/${locale}/success-stories`,
      label: t.nav.stories,
      icon: HeartHandshake,
      exactHome: false,
    },
  ];

  const isActive = (href: string, exactHome: boolean) => {
    if (exactHome) {
      return (
        pathname === "/lofo" ||
        pathname === "/lofo/" ||
        pathname === "/lofo/th" ||
        pathname === "/lofo/th/" ||
        pathname === "/lofo/en" ||
        pathname === "/lofo/en/"
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="w-full">
      {/* Tier 1: Top Walailak Banner (links back to root CSPD services portal) */}
      <div
        className="w-full bg-white dark:bg-[#020617] transition-colors"
        style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
      >
        <div className="max-w-[1280px] mx-auto px-3 py-[10px] flex items-center justify-center">
          <Link href="/" className="block max-w-full focus:outline-none">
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
          </Link>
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
                {locale === "th"
                  ? SITE_CONFIG.facebookLabelTh
                  : SITE_CONFIG.facebookLabelEn}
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

      {/* Tier 3: Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#020617]/85 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Desktop Left Nav Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((item) => {
              const active = isActive(item.href, item.exactHome);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Left Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t.nav.menu}
            className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Right Utilities: International TH | EN Toggle + Theme Toggle */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={t.nav.switchLang}
              className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-900"
            >
              <Link
                href={thPath}
                className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors ${
                  locale === "th"
                    ? "bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs font-bold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
                }`}
              >
                TH
              </Link>
              <Link
                href={enPath}
                className={`px-2.5 py-1 rounded-md text-xs tracking-wide transition-colors ${
                  locale === "en"
                    ? "bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs font-bold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium"
                }`}
              >
                EN
              </Link>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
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

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1224] px-4 py-3 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exactHome);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    active
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <Link
                href={`/lofo/${locale}/about`}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2 text-sm text-slate-600 dark:text-slate-400"
              >
                {t.nav.about}
              </Link>
              <Link
                href="/lofo/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-slate-800 dark:text-blue-300 border border-slate-700"
              >
                {t.nav.admin}
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
