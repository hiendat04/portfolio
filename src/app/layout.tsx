import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CommandPalette } from "@/components/CommandPalette";
import { site } from "@/content/site";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-plex-sans",
  display: "swap",
});

const serif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-plex-serif",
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
    "I build data pipelines, and the platforms that serve ML and LLMs in the cloud.",
  openGraph: {
    title: "Dat Mai | Software Engineer",
    description:
      "I build data pipelines, and the platforms that serve ML and LLMs in the cloud.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dat Mai | Software Engineer",
    description:
      "I build data pipelines, and the platforms that serve ML and LLMs in the cloud.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable}`}
      // Tells Next to suspend smooth scrolling while a route transition runs,
      // so the scroll reset does not animate over the view transition.
      data-scroll-behavior="smooth"
    >
      <body className="bg-bg font-sans text-fg antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Nav />
        {children}
        <Footer />
        <CommandPalette />
      </body>
    </html>
  );
}
