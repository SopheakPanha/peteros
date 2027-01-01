import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { profile } from "@/content/profile";
import "./globals.css";

// Self-hosted variable fonts (OFL) — no runtime request to Google.
const figtree = localFont({ src: "../fonts/Figtree.woff2", variable: "--font-figtree", weight: "300 900", display: "swap" });
const sora = localFont({ src: "../fonts/Sora.woff2", variable: "--font-sora", weight: "100 800", display: "swap" });
const mono = localFont({
  src: "../fonts/JetBrainsMono.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  ...(profile.siteUrl ? { metadataBase: new URL(profile.siteUrl) } : {}),
  title: `${profile.name} — ${profile.role} and ${profile.aspiration}`,
  description: profile.seoDescription,
  applicationName: "PeterOS",
  authors: [{ name: profile.name }],
  keywords: [profile.name, "software engineer", "portfolio", "computer science", "TypeScript", "React", "Next.js", "internship"],
  openGraph: {
    type: "website",
    siteName: "PeterOS",
    title: `PeterOS — ${profile.name}`,
    description: profile.seoDescription,
  },
  twitter: { card: "summary_large_image", title: `PeterOS — ${profile.name}`, description: profile.seoDescription },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#040405",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${sora.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
