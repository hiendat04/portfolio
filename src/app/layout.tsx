import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { CommandPalette } from "@/components/CommandPalette";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-khaki-theta-31y8tcsndb.vercel.app"),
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
