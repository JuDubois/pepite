import type { MetadataRoute } from "next";
import { asset } from "@/lib/base-path";

// Généré au build : permet d’installer Pépite sur l’écran d’accueil du téléphone.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pépite",
    short_name: "Pépite",
    description: "Un espace pour garder tes petits moments précieux.",
    start_url: asset("/"),
    scope: asset("/"),
    display: "standalone",
    orientation: "portrait",
    lang: "fr",
    background_color: "#191934",
    theme_color: "#fcf9f4",
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
