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
  title: "Northstar — Monthly Closing",
  description:
    "Finance ERP dashboard for small business: CSV-based monthly closing, AI-assisted categorization, and reconciliation.",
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
