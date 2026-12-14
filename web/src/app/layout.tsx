import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Open_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { LanguageProvider } from "@/lib/LanguageContext";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif-editorial",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-telemetry",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SanghaFlow | AI Supply-Chain for Odisha SHGs",
  authors: [{ name: "Team ALDRO" }],
  description:
    "SanghaFlow by Team ALDRO (Algorithm • Logic • Data • Response • Optimization) — Offline-first explainable AI & cooperative bulk buying for Odisha women SHGs.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#903000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fffdee] text-[#1c1d1f]">
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
