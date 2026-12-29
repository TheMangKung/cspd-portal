import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Plus_Jakarta_Sans, Prompt } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const ibmThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: `${SITE_CONFIG.orgNameTh} | ${SITE_CONFIG.orgNameEn}`,
  description: SITE_CONFIG.orgTaglineTh,
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('lofo-theme');
    if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${jakarta.variable} ${ibmThai.variable} ${prompt.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-slate-50 text-slate-900 dark:bg-[#020617] dark:text-slate-100 flex flex-col selection:bg-blue-500/30 selection:text-blue-200">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
