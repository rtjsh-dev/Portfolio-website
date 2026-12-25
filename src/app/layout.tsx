import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import localFont from "next/font/local";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/content/site";
import { pageMeta, personSchema, websiteSchema } from "@/lib/seo";
import "./globals.css";

// One family for everything. Its width runs from 62% to 125%, which the headings use.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
// Holds only the letters of the name in Nepali, for the back of the ID card, which keeps it under 2 KB.
const anekNepali = localFont({
  src: "../assets/fonts/anek-devanagari-name.woff2",
  weight: "700",
  variable: "--font-anek-ne",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  ...pageMeta({ title: site.title, description: site.description, path: "/" }),
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#101c86" },
  ],
};

// Runs before first paint: a saved choice wins, otherwise follow the device.
const themeScript = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}
if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${anekNepali.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd graph={[personSchema, websiteSchema]} />
      </head>
      <body>
        <a
          href="#main"
          className="button fixed top-4 left-4 z-50 -translate-y-24 focus:translate-y-0"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ChatWidget />
      </body>
    </html>
  );
}
