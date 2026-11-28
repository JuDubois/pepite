import Link from "next/link";
import SubmitButton from "@/components/SubmitButton";
import { login } from "./actions";

const errorMessages: Record<string, string> = {
  "1": "La connexion a échoué. Vérifie ton e-mail et ton mot de passe.",
  confirmation: "Ce lien n’a pas permis d’ouvrir ta session : il peut avoir expiré, avoir déjà été utilisé ou avoir été ouvert dans un autre navigateur. Si ton adresse est confirmée, connecte-toi ci-dessous. Sinon, recommence l’inscription.",
  "email-non-confirme": "Confirme ton adresse avec le lien reçu par e-mail avant de te connecter.",
  limite: "Trop de tentatives de connexion. Patiente avant de réessayer.",
  service: "Le service de connexion est indisponible pour le moment. Réessaie un peu plus tard.",
  deconnexion: "La déconnexion n’a pas abouti. Réessaie depuis l’accueil.",
};

export default async function Connexion({
  searchParams,
}: {
  searchParams: Promise<{
    erreur?: string | string[];
    deconnexion?: string | string[];
  }>;
}) {
  const { erreur, deconnexion } = await searchParams;
  const errorMessage =
    typeof erreur === "string"
      ? Object.hasOwn(errorMessages, erreur) ? errorMessages[erreur] : errorMessages["1"]
      : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 py-12">
      <Link href="/" className="w-fit text-sm underline underline-offset-4">
        Retour à Pépite
      </Link>
      <h1 className="text-3xl font-semibold">Se connecter</h1>

      {errorMessage && (
        <p role="alert" className="rounded-lg border border-red-400 p-4">
          {errorMessage}
        </p>
      )}

      {deconnexion === "1" && (
        <p role="status">Tu es bien déconnecté.</p>
      )}

      <form action={login} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          E-mail
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-gray-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
        </label>
        <label className="flex flex-col gap-2">
          Mot de passe
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-gray-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
        </label>
        <SubmitButton label="Se connecter" pendingLabel="Connexion en cours…" />
      </form>

      <p>
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium underline underline-offset-4">
          Créer mon compte
        </Link>
      </p>
    </main>
  );
}
