import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site statique pour GitHub Pages : pas de serveur, tout se passe dans le navigateur.
  output: "export",
  // Sous-dossier sur GitHub Pages (/pepite), racine en local.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Chaque page devient un dossier avec index.html, servi tel quel par GitHub Pages.
  trailingSlash: true,
  // Pas d’optimiseur d’images sans serveur : les images sont servies telles quelles.
  images: { unoptimized: true },
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
