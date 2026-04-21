import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Movie Recommender | AI-Powered Film Discovery",
  description:
    "Discover your next favorite film with our AI-powered movie recommendation engine. Using advanced content-based filtering and NLP techniques.",
  keywords: ["movies", "recommendations", "AI", "film", "machine learning"],
};

export const viewport: Viewport = {
  themeColor: "#0f0f14",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-background">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen film-grain`}
      >
        {children}
      </body>
    </html>
  );
}
