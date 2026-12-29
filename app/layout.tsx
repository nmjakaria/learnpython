import type { Metadata } from "next";
import { Geist_Mono, Noto_Serif_Bengali } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { ProgressProvider } from "@/components/progress/progress-provider";
import { getCurriculum } from "@/lib/content";
import "./globals.css";

const bengaliSerif = Noto_Serif_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const curriculum = getCurriculum();

export const metadata: Metadata = {
  title: {
    default: curriculum.title,
    template: `% | ${curriculum.title}`,
  },
  description:
    curriculum.tagline ??
    "বাংলায় ধাপে ধাপে ইন্টারঅ্যাক্টিভ Python programming শিখুন",
};

const themeInitScript = `(() => {
  try {
    const stored = localStorage.getItem('learnpython-theme');
    const dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${bengaliSerif.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
