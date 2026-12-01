import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { PERIOD_INIT_SCRIPT } from "@/lib/period";
import { SPLASH_INIT_SCRIPT } from "@/lib/splash";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Pépite",
  description: "Un espace pour garder tes petits moments précieux.",
  // Ouverture en plein écran depuis l’écran d’accueil de l’iPhone.
  appleWebApp: { capable: true, title: "Pépite", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fcf9f4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-period="j"
      // Le script ci-dessous remplace data-period avant l’hydratation.
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PERIOD_INIT_SCRIPT + SPLASH_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
