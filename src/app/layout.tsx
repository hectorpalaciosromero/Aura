import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const viewport: Viewport = {
  themeColor: "#050510",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Aura — Curador Musical Inteligente",
    template: "%s | Aura",
  },
  description:
    "La IA que entiende la banda sonora de tu vida. Conecta tu Spotify, describe cualquier mood o escena y obtén la playlist perfecta de tus canciones favoritas.",
  keywords: [
    "spotify",
    "ai",
    "playlist",
    "music",
    "mood",
    "curator",
    "inteligencia artificial",
    "curación musical",
    "gemini",
  ],
  authors: [{ name: "Aura" }],
  creator: "Aura",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Aura",
    title: "Aura — La IA que entiende tu música",
    description:
      "Conecta Spotify, describe cualquier mood y obtén la playlist perfecta curada de tus propios Me Gusta.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aura — La IA que entiende tu música",
    description:
      "Conecta Spotify, describe cualquier mood y obtén la playlist perfecta curada de tus propios Me Gusta.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/logo.png" />
      </head>
      <body className="min-h-full flex flex-col noise">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(10, 10, 26, 0.95)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#f0f0f6",
              backdropFilter: "blur(20px)",
              fontFamily: "var(--font-geist-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
