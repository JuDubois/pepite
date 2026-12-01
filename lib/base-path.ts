// Préfixe du site quand il est servi dans un sous-dossier
// (GitHub Pages : https://judubois.github.io/pepite/). Vide en local.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Chemin d’un fichier de public/ : next/image et le manifeste n’ajoutent pas le préfixe.
export function asset(path: string) {
  return `${BASE_PATH}${path}`;
}
