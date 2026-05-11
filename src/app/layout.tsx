import type { Metadata } from "next";
import { Fraunces, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Editorial Finance triad — locked at brainstorm 2026-05-10.
// Display: Fraunces (variable serif, opsz axis for hero KPI numbers).
// Sans: Inter Tight (denser than Inter, defensible non-default).
// Mono: JetBrains Mono (true tabular figures + slashed zero).
const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["opsz"],
  display: "swap",
});

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Northstar — Monthly Closing",
    template: "%s · Northstar",
  },
  description:
    "Finance ERP dashboard for small business: CSV-based monthly closing, AI-assisted categorization, and reconciliation. Portfolio MVP.",
  applicationName: "Northstar",
  authors: [{ name: "Alif Rizqullah M" }],
  keywords: [
    "finance",
    "erp",
    "small business",
    "monthly closing",
    "csv",
    "dashboard",
    "next.js",
    "portfolio",
  ],
  openGraph: {
    title: "Northstar — Monthly Closing",
    description:
      "Finance ERP dashboard for small business — CSV-based closing, AI-ready, dummy data only.",
    type: "website",
    siteName: "Northstar",
    // OG image is auto-discovered from src/app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: "Northstar — Monthly Closing",
    description:
      "Finance ERP dashboard for small business — CSV-based closing, AI-ready, dummy data only.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Separate viewport export (Next 16 split metadata + viewport per docs).
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F2" },
    { media: "(prefers-color-scheme: dark)", color: "#1F2230" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
