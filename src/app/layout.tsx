import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Serif } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeSync } from "@/components/wellness/ThemeSync";
import { ErrorBoundary } from "@/components/wellness/ErrorBoundary";
import { ServiceWorkerRegister } from "@/components/wellness/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Тихий день · Quiet Day",
  description: "Дыхание, вода, настроение, сон и тихая рефлексия — в одном дне. Your daily rhythm: breath, water, mood, sleep and a quiet reflection.",
  keywords: ["wellness", "meditation", "breathing", "hydration", "mood", "тихий день", "медитация", "дыхание"],
  authors: [{ name: "Quiet Day" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Quiet Day",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  openGraph: {
    title: "Тихий день · Quiet Day",
    description: "Дыхание, вода, настроение, сон и тихая рефлексия — в одном дне.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5e6c8" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" async />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSerif.variable} antialiased bg-background text-foreground phase-bg`}
      >
        <ErrorBoundary>
          <ThemeSync />
          <ServiceWorkerRegister />
          <div className="orb orb-1" aria-hidden />
          <div className="orb orb-2" aria-hidden />
          {children}
          <Toaster />
          <SonnerToaster position="top-center" />
        </ErrorBoundary>
      </body>
    </html>
  );
}
