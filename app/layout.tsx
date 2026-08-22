import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Grod - Your Intelligent Personal Health Companion",
  description:
    "Grod is your warm, intelligent AI health companion. Track your health, manage medications, and get personalized guidance - all in one place.",
  keywords: ["health", "AI companion", "medication tracking", "wellness", "pregnancy", "maternal care"],
  authors: [{ name: "Grod Health" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f0faf8" },
    { media: "(prefers-color-scheme: dark)",  color: "#0e1210" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}