import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { CommandPalette } from "@/components/CommandPalette";
import { site } from "@/content/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Dat Mai | Software Engineer",
  description:
    "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
  openGraph: {
    title: "Dat Mai | Software Engineer",
    description:
      "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dat Mai | Software Engineer",
    description:
      "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <ThemeProvider>
          {children}
          <CommandPalette />
        </ThemeProvider>
      </body>
    </html>
  );
}
