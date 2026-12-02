import type { Metadata } from "next";
import { Figtree, Geist, Geist_Mono, IBM_Plex_Mono, Inter, Outfit } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { SmoothAnchorLinks } from "@/components/layout/SmoothAnchorLinks";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  weight: "900",
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  weight: ["300", "400", "500", "600"],
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: "400",
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${figtree.variable} ${ibmPlexMono.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f6f4f0] text-[#171412] font-sans">
        <SmoothAnchorLinks />
        <main
          id="main-content"
          className="relative z-10 flex-1 border-b border-[rgb(23_20_18_/_0.14)] bg-[#f6f4f0] shadow-[0_24px_48px_-18px_rgba(23,20,18,0.18)]"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
