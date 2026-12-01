"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Loading from "@/components/Loading";
import { exchangeCode } from "@/lib/auth";

// Retour du lien de confirmation : échange le code contre une session, dans le navigateur.
export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code || params.has("error")) {
      router.replace("/connexion/?erreur=confirmation");
      return;
    }

    // Le code est à usage unique : il ne reste pas dans l’adresse de l’accueil.
    exchangeCode(code).then((ok) => {
      router.replace(ok ? "/?inscription=1" : "/connexion/?erreur=confirmation");
    });
  }, [router]);

  return (
    <main className="flex flex-1 items-center justify-center">
      <Loading label="Ouverture de ta session…" />
    </main>
  );
}
