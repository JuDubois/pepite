import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  let destination = "/connexion?erreur=confirmation";

  // Le code est à usage unique. Le client retrouve le vérificateur dans les cookies.
  if (code && !url.searchParams.has("error")) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error && data.session) {
        destination = "/?inscription=1";
      }
    } catch {
      destination = "/connexion?erreur=confirmation";
    }
  }

  // Une destination relative conserve l’adresse du navigateur et donc ses cookies.
  // Le code ne reste pas dans l’adresse de l’accueil.
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: destination },
  });
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
