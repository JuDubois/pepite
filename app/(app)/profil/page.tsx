import SubmitButton from "@/components/SubmitButton";
import { logout } from "@/app/connexion/actions";
import { requireUser } from "@/lib/supabase/require-user";

export default async function Profil() {
  const { email } = await requireUser();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-display text-[32px] leading-tight font-semibold">Profil</h1>
      <div className="rounded-3xl bg-surface-container p-4">
        <p className="text-sm text-ink-muted">Connecté·e avec</p>
        <p className="font-bold break-all">{email ?? "ton compte"}</p>
      </div>
      <p className="text-ink-muted">
        Tes pépites et tes séances de respiration sont enregistrées sur ton compte. Toi seul·e peux les voir.
      </p>
      <form action={logout}>
        <SubmitButton label="Se déconnecter" pendingLabel="Déconnexion…" />
      </form>
    </section>
  );
}
