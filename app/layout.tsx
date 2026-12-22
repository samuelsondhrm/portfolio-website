import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { bootScript } from "@/components/intro/intro";
import { Preloader } from "@/components/intro/Preloader";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Scramble } from "@/components/site/Scramble";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { PageTransition } from "@/components/transition/PageTransition";
import { site } from "@/content/site";
import "./globals.css";

// Self-hosted copies of the Google Fonts files (latin subset). next/font/google
// downloads at build time, and this build must work offline.
const martian = localFont({
  src: "./fonts/martian-mono-latin-wght-normal.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-martian",
});

const plex = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  display: "swap",
  variable: "--font-plex",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: site.title, template: `%s | ${site.shortName}` },
  description: site.description,
  openGraph: { siteName: site.title, type: "website", locale: "en" },
};

export const viewport: Viewport = { themeColor: "#f2efe7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${martian.variable} ${plex.variable}`} suppressHydrationWarning>
      <body>
        {/* Runs before the first paint. It decides if anything may start hidden. */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <a href="#content" className="skip-link">
          {site.skipLink}
        </a>
        <Preloader />
        <SmoothScroll>
          <Header />
          <main id="content" tabIndex={-1} className="outline-none" data-page-content="">
            {children}
          </main>
          <Footer />
          <PageTransition />
        </SmoothScroll>
        <Scramble />
      </body>
    </html>
  );
}
