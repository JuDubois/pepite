import Link from "next/link";
import PepitePrompt from "@/components/PepitePrompt";
import SubmitButton from "@/components/SubmitButton";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/connexion/actions";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ inscription?: string | string[] }>;
}) {
  const { inscription } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const isSignedIn = !error && Boolean(data?.claims.sub);
  const email = typeof data?.claims.email === "string" ? data.claims.email : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <nav aria-label="Mon compte" className="flex flex-wrap items-center justify-end gap-4">
        {isSignedIn ? (
          <>
            <p className="break-all text-sm">Connecté{email ? ` : ${email}` : ""}</p>
            <form action={logout}>
              <SubmitButton label="Se déconnecter" pendingLabel="Déconnexion…" />
            </form>
          </>
        ) : (
          <>
            <Link href="/connexion" className="underline underline-offset-4">Se connecter</Link>
            <Link href="/inscription" className="underline underline-offset-4">Créer mon compte</Link>
          </>
        )}
      </nav>

      {inscription === "1" && isSignedIn && (
        <p role="status" className="rounded-lg border border-blue-400 p-4">
          Bienvenue ! Ton compte est prêt et tu es connecté.
        </p>
      )}

      <div className="flex flex-col items-center gap-4">
        <h1 className="text-6xl text-blue-900 dark:text-blue-300">Pépite</h1>
        <p className="text-2xl">Bienvenue dans ton espace</p>
        <PepitePrompt />
      </div>
    </main>
  );
}
