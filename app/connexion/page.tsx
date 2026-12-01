"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import AuthShell, { inputClass } from "@/components/AuthShell";
import { LOGIN_ERRORS, errorMessage, signIn } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(params.get("erreur"));
  const [pending, setPending] = useState(false);
  const loggedOut = params.get("deconnexion") === "1";
  const message = errorMessage(LOGIN_ERRORS, error);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    const result = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    if (!result.error) {
      router.replace("/");
      return;
    }
    setError(result.error);
    setPending(false);
  }

  return (
    <>
      {message && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          {message}
        </p>
      )}
      {loggedOut && !message && (
        <p role="status" className="rounded-3xl bg-mint p-4 text-teal-ink">
          Tu es déconnecté·e. À bientôt sous les étoiles.
        </p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-bold">E-mail</span>
          <input name="email" type="email" autoComplete="email" required className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-bold">Mot de passe</span>
          <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="bg-cta mt-2 rounded-full px-5 py-4 font-display text-lg font-semibold text-cta-ink disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <p className="text-center text-ink-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription/" className="font-bold text-ink underline underline-offset-4">
          Créer mon compte
        </Link>
      </p>
    </>
  );
}

export default function Connexion() {
  return (
    <AuthShell title="Bon retour" subtitle="Ton ciel t’attend, tout doucement.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
