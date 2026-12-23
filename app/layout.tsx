import type { Metadata, Viewport } from "next";
import { Anybody, Schibsted_Grotesk } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BookBar } from "@/components/book-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { booking } from "@/lib/navigation";
import { demo, site } from "@/lib/site";
import "./style.css";

const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anybody",
});
const text = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    default: site.name + " | " + site.title,
    template: "%s | " + site.name,
  },
  description: site.description,
  icons: { icon: "/icon.svg" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    siteName: site.name,
    images: [
      {
        url: "/share.png",
        width: 1200,
        height: 630,
        alt: "JS_TRIMS, fade barber in Brisbane, QLD",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  // A preview with example prices must not turn up in search results.
  robots: demo ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#e6e9ea",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={display.variable + " " + text.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <BookBar href={booking} />
        {process.env.VERCEL && <SpeedInsights />}
      </body>
    </html>
  );
}
