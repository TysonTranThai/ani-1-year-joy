import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Caveat, Dancing_Script, Playfair_Display } from "next/font/google";
import "./globals.css";
import "./styles/base.css";
import "./styles/cover-nav.css";
import "./styles/hero-letter.css";
import "./styles/album-story.css";
import "./styles/music.css";
import "./styles/reasons.css";
import "./styles/finale.css";
import "./styles/admin.css";
import "./styles/joy-pink.css";
import "./styles/joy-chapters.css";
import "./styles/storybook.css";
import "./styles/gate.css";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const dancing = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  variable: "--font-dancing",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tysontranthai.github.io/ani-1-year-joy"
).replace(/\/+$/, "");
const TITLE = "For Joy · Our First Anniversary · 18.12.2026";
const DESCRIPTION =
  "A pink scrapbook I made for Joy. Real photos, our first messages, and all the little things I remember from our first year.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s · For Joy",
  },
  description: DESCRIPTION,
  applicationName: "For Joy · Our First Anniversary",
  authors: [{ name: "Tyson" }],
  keywords: ["Joy", "anniversary", "love letter", "pink scrapbook", "18.12.2026", "our first anniversary"],
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: "For Joy · Our First Anniversary",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "For Joy, a pink scrapbook cover with a cute sea lion holding a love letter, pink gingham, and the date 18.12.2026.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${SITE_URL}/og-image.jpg`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#c75b82",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${caveat.variable} ${dancing.variable}`}>
        <a className="skip-link" href="#main-content">
          Skip to the scrapbook
        </a>
        {children}
      </body>
    </html>
  );
}
