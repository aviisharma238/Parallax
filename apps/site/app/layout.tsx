import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { share } from "@/lib/share";
import "./globals.css";

/** The headline's one serif word. */
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://parallaxui.vercel.app";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  ...share("/"),
  applicationName: "Parallax",
  keywords: [
    "Parallax",
    "parallax-ui",
    "isometric UI",
    "interactive components",
    "motion UI",
    "React components",
    "SVG animation",
    "spring physics",
    "developer tools",
    "micro-interactions",
    "Ayush Sharma",
    "aviisharma238",
    "web animation",
  ],
  authors: [{ name: "Ayush Sharma", url: "https://github.com/aviisharma238" }],
  creator: "Ayush Sharma",
  publisher: "Ayush Sharma",
  category: "technology",
  classification: "Developer Tools / Interactive UI Library",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: "_7G1NUWgOwXSuWaLUTHBPgRccGOGBfatjnuMfRpiMIo",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE}/#app`,
      "name": "Parallax",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All",
      "url": SITE,
      "description": "Fifty isometric line figures that answer the pointer. Interactive Components. Motion. Depth. SVG, 0 dependencies.",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "softwareVersion": "0.5.1",
      "author": {
        "@type": "Person",
        "name": "Ayush Sharma",
        "url": "https://github.com/aviisharma238",
      },
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${SITE}/#code`,
      "name": "parallax-ui",
      "programmingLanguage": ["TypeScript", "JavaScript", "React", "SVG"],
      "codeRepository": "https://github.com/aviisharma238/Parallax",
      "license": "https://opensource.org/licenses/MIT",
      "author": {
        "@type": "Person",
        "name": "Ayush Sharma",
        "url": "https://github.com/aviisharma238",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      "url": SITE,
      "name": "Parallax",
      "description": "Interactive Components. Motion. Depth.",
      "publisher": {
        "@type": "Person",
        "name": "Ayush Sharma",
        "url": "https://github.com/aviisharma238",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${serif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
