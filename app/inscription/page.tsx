import Link from "next/link";
import SubmitButton from "@/components/SubmitButton";
import { signup } from "./actions";

const errorMessages: Record<string, string> = {
  "1": "Impossible de finaliser l’inscription. Réessaie ou connecte-toi si tu as déjà un compte.",
  email: "Saisis une adresse e-mail valide.",
  "mot-de-passe": "Choisis un mot de passe d’au moins 8 caractères, suffisamment difficile à deviner.",
  limite: "Trop de demandes ont été envoyées. Patiente avant de réessayer.",
  "envoi-email": "L’envoi de l’e-mail n’est pas autorisé pour cette adresse. Contacte la personne qui gère Pépite.",
  service: "Le service d’inscription est indisponible pour le moment. Réessaie un peu plus tard.",
};

export default async function Inscription({
  searchParams,
}: {
  searchParams: Promise<{
    erreur?: string | string[];
    confirmation?: string | string[];
  }>;
}) {
  const { erreur, confirmation } = await searchParams;
  const errorMessage =
    typeof erreur === "string"
      ? Object.hasOwn(errorMessages, erreur) ? errorMessages[erreur] : errorMessages["1"]
      : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 py-12">
      <Link href="/" className="w-fit text-sm underline underline-offset-4">
        Retour à Pépite
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Créer mon compte</h1>
        <p>Un espace pour garder tes petits moments précieux.</p>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-lg border border-red-400 p-4">
          {errorMessage}
        </p>
      )}

      {confirmation === "1" ? (
        <div role="status" className="space-y-3 rounded-lg border border-blue-400 p-4">
          <p>Consulte tes e-mails pour confirmer ton adresse, y compris les indésirables.</p>
          <p>Ouvre le lien dans le navigateur où tu viens de créer ton compte.</p>
          <p>Si tu as déjà un compte, tu peux te connecter directement.</p>
        </div>
      ) : (
        <form action={signup} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            E-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required
              className="w-full rounded-lg border border-gray-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            />
          </label>

          <label className="flex flex-col gap-2">
            Mot de passe
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              required
              aria-describedby="password-help"
              className="w-full rounded-lg border border-gray-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            />
            <span id="password-help" className="text-sm">Au moins 8 caractères.</span>
          </label>

          <SubmitButton label="Créer mon compte" pendingLabel="Création en cours…" />
        </form>
      )}

      <p>
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-medium underline underline-offset-4">
          Se connecter
        </Link>
      </p>
    </main>
  );
}
