"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthShell, { inputClass } from "@/components/AuthShell";
import { SIGNUP_ERRORS, errorMessage, signUp } from "@/lib/auth";

export default function Inscription() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const message = errorMessage(SIGNUP_ERRORS, error);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    const result = await signUp(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.session) {
      router.replace("/?inscription=1");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell title="Vérifie tes e-mails" subtitle="Une petite étoile est en route vers ta boîte.">
        <p role="status" className="rounded-3xl bg-mint p-4 text-teal-ink">
          Ouvre le lien de confirmation reçu par e-mail, sur ce même appareil et dans ce même navigateur. Ton compte sera
          alors prêt.
        </p>
        <Link href="/connexion/" className="text-center font-bold underline underline-offset-4">
          Retour à la connexion
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Créer mon compte" subtitle="Une pépite par jour, et le ciel s’allume.">
      {message && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          {message}
        </p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-bold">E-mail</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-bold">Mot de passe</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            aria-describedby="password-hint"
            className={inputClass}
          />
          <span id="password-hint" className="text-sm text-ink-muted">
            Au moins 8 caractères.
          </span>
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="bg-cta mt-2 rounded-full px-5 py-4 font-display text-lg font-semibold text-cta-ink disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Création…" : "Créer mon compte"}
        </button>
      </form>

      <p className="text-center text-ink-muted">
        Déjà un compte ?{" "}
        <Link href="/connexion/" className="font-bold text-ink underline underline-offset-4">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  );
}
