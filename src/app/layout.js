import PhotoshopSplashScreen from "../components/PhotoshopSplashScreen";
import PhotoshopToolbar from "../components/PhotoshopToolbar";
import ClientScripts from "../components/ClientScripts";
import "./globals.css";
import "./styles.css";
import { Outfit, JetBrains_Mono, Inter, Monoton } from "next/font/google";

// ── Google Fonts ──────────────────────────────────────────────────────────────
// display: 'swap' prevents invisible text while the font loads.
// Variable-weight axes reduce network requests where the font supports it.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-outfit",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jetbrains",
  preload: false, // secondary font — no need to block render
});

const monoton = Monoton({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-monoton",
  preload: false, // decorative / large bg text only
});

// ── Metadata ──────────────────────────────────────────────────────────────────
export const metadata = {
  title: {
    default: "Syam Manohar — Graphic Designer, Kerala",
    template: "%s | Syam Manohar",
  },
  description:
    "Portfolio of Syam Manohar — a Kerala-based graphic designer crafting social media, logo, print, brochure, flyer and thumbnail designs.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "Syam Manohar — Graphic Designer",
    description:
      "Selected works in social media, logos, print, and thumbnails. Based in Kerala, India.",
    images: [
      {
        url: "/assets/page_1.jpg",
        width: 1200,
        height: 630,
        alt: "Syam Manohar portfolio preview",
      },
    ],
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Syam Manohar — Graphic Designer",
    description:
      "Selected works in social media, logos, print, and thumbnails. Based in Kerala, India.",
    images: ["/assets/page_1.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  authors: [{ name: "Syam Manohar" }],
  keywords: [
    "graphic designer",
    "Kerala",
    "social media design",
    "logo design",
    "print design",
    "thumbnail design",
    "Syam Manohar",
  ],
};

// ── Root Layout ───────────────────────────────────────────────────────────────
export default function RootLayout({ children }) {
  const fontVars = [
    inter.variable,
    outfit.variable,
    jetbrainsMono.variable,
    monoton.variable,
  ].join(" ");

  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Preconnect to Google Fonts CDN to shorten font load time */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <PhotoshopSplashScreen />
        <PhotoshopToolbar />

        {/* Background neon-grid canvas — purely decorative */}
        <canvas id="neon-grid-canvas" aria-hidden="true" />

        {/* Custom cursor elements */}
        <div id="cursor-dot" aria-hidden="true" />
        <div id="cursor-ring" aria-hidden="true">
          <span id="cursor-label" />
        </div>

        {children}

        <ClientScripts />
      </body>
    </html>
  );
}
