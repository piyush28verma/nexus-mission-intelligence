import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatusBar } from "@/components/layout/StatusBar";
import { Providers } from "@/components/layout/Providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "NEXUS — Mission Intelligence", template: "%s · NEXUS" },
  description: "AI-powered space mission intelligence platform. Transform raw space data into actionable insights using IBM Granite on watsonx.ai.",
  keywords: ["space", "AI", "NASA", "IBM Granite", "watsonx", "mission intelligence", "telemetry", "asteroids"],
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="h-full bg-[#000000] text-[#e0f2fe] overflow-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-lg focus:bg-[#38bdf8] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#000000]"
        >
          Skip to main content
        </a>
        <div className="starfield" aria-hidden="true" />
        <Providers>
          <div className="flex h-full">
            <Sidebar />
            <div className="flex flex-1 flex-col min-w-0">
              <StatusBar />
              <main
                id="main-content"
                className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"
                style={{
                  scrollbarGutter: "stable",
                }}
              >
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
