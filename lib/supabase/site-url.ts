// L’adresse de l’app est distincte de l’URL du projet Supabase.
export function getAuthCallbackUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("L’adresse de l’application est manquante.");
  }

  const url = new URL(siteUrl);

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("L’adresse de l’application est invalide.");
  }

  return new URL("/auth/callback", url).toString();
}
