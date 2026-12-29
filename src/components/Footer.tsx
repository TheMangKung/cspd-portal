import type { Locale } from "@/config/site";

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

export function Footer({ locale }: { locale: Locale }) {
  const isTh = locale === "th";

  return (
    <footer
      className="mt-auto border-t border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-[#050b18] text-[#5b3fa0] dark:text-[#c4b5fd] transition-colors"
      style={{ fontFamily: "var(--font-prompt), var(--font-thai), sans-serif" }}
    >
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-lg sm:text-xl font-bold text-[#5b3fa0] dark:text-[#c4b5fd]">
          {isTh
            ? "ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์"
            : "Division of Student Support and Development, Walailak University"}
        </h2>

        <div className="mt-3 space-y-1 text-sm text-[#5b3fa0]/90 dark:text-slate-300">
          <p>
            {isTh
              ? "อาคารไทยบุรี มหาวิทยาลัยวลัยลักษณ์"
              : "Thai Buri Building, Walailak University"}
          </p>
          <p>
            {isTh
              ? "222 ตำบลไทยบุรี อำเภอท่าศาลา จังหวัดนครศรีธรรมราช 80160"
              : "222 Thaiburi, Thasala District, Nakhon Si Thammarat 80160, Thailand"}
          </p>
          <p>
            {isTh ? "โทร " : "Tel. "}
            <a href="tel:075673158" className="hover:underline">
              075-673158 (WU Support Center)
            </a>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center">
          <a
            href="https://www.facebook.com/cspdwu"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-[#f4f1fc] text-[#5b3fa0] hover:bg-[#e9e2fa] dark:bg-purple-500/15 dark:text-[#c4b5fd] dark:hover:bg-purple-500/25 transition-colors"
          >
            <FacebookIcon className="w-5 h-5" />
          </a>
        </div>

        <div className="mt-5">
          <a
            href="https://www.wusab.net/developers"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline underline-offset-4 text-[#6b4eb8] hover:text-[#4c2e96] dark:text-[#c4b5fd] dark:hover:text-white transition-colors"
          >
            Author: Perawat Awae
          </a>
        </div>

        <p className="mt-4 text-xs sm:text-sm text-[#6b4eb8]/85 dark:text-slate-400">
          {isTh
            ? "Copyright © 2026 ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์"
            : "Copyright © 2026 Division of Student Support and Development, Walailak University"}
        </p>
      </div>
    </footer>
  );
}
