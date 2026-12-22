import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";
import { SiteJsonLd } from "@/components/seo/SiteJsonLd";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { Analytics } from "@/components/Analytics";
import { ConsentDefaults } from "@/components/ConsentDefaults";
import { ServiceWorker } from "@/components/ServiceWorker";
import { InstallPrompt } from "@/components/retention/InstallPrompt";
import { SITE } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Devanagari for Hindi pages (UI/UX Batch 2). Inter has no Devanagari
// glyphs, so Hindi text used to fall back to whatever system font the
// device had. Noto Sans Devanagari (SIL OFL) is loaded as a variable
// font, devanagari subset only, display:swap. preload is off so English
// pages pay nothing: the browser fetches it only when Devanagari text
// actually renders (Hindi pages, Hindi link labels).
const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  display: "swap",
  preload: false,
});

/** viewport-fit=cover so env(safe-area-inset-*) works on notched phones. */
export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  verification: {
    google: "t-eiz4mrL9F3_AbxuxoadnU1E0I0pOho5VaTfzju70o",
    ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
      : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoDevanagari.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {/* Hindi pages: set <html lang="hi"> before first paint (the Hindi
            layout also wraps content in lang="hi" for SSR/screen readers). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(location.pathname==='/hi'||location.pathname.indexOf('/hi/')===0){document.documentElement.lang='hi';}",
          }}
        />
        <SiteJsonLd />
        <ConsentDefaults />
        <AdSenseScript />
        <Analytics />
        <SiteShell>{children}</SiteShell>
        <ServiceWorker />
        <InstallPrompt />
      </body>
    </html>
  );
}
