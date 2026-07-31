import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://le-delice-du-faso.com"),
  title: "Le Délice du Faso - Restaurant Traditionnel Burkinabè à Ouagadougou",
  description:
    "Découvrez l'authentique cuisine traditionnelle burkinabè au Délice du Faso. Spécialités africaines, plats du jour et expérience culinaire unique au cœur de Ouagadougou.",
  keywords: [
    "restaurant",
    "Burkina Faso",
    "Ouagadougou",
    "cuisine burkinabè",
    "cuisine africaine",
    "riz gras",
    "tô",
    "maafe",
    "restaurant traditionnel",
    "Le Délice du Faso",
  ],
  authors: [{ name: "Le Délice du Faso" }],
  icons: {
    icon: "/images/logo.png",
  },
  openGraph: {
    title: "Le Délice du Faso - Restaurant Traditionnel Burkinabè",
    description:
      "L'authentique saveur du Burkina à Ouagadougou. Cuisine traditionnelle burkinabè et spécialités africaines préparées avec passion.",
    url: "https://le-delice-du-faso.com",
    siteName: "Le Délice du Faso",
    type: "website",
    images: [
      {
        url: "/images/hero.png",
        width: 1200,
        height: 630,
        alt: "Le Délice du Faso - Restaurant Burkinabè",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Le Délice du Faso - Restaurant Traditionnel Burkinabè",
    description:
      "L'authentique saveur du Burkina à Ouagadougou. Cuisine traditionnelle et spécialités africaines.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
