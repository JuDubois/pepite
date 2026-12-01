"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import BirthdayFields from "@/components/BirthdayFields";
import ConfirmForm from "@/components/ConfirmForm";
import ConstellationSvg from "@/components/ConstellationSvg";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import { useSession } from "@/components/SessionGate";
import SubmitButton from "@/components/SubmitButton";
import { signOut } from "@/lib/auth";
import { WORLDS, WORLD_IDS, childProgress, childSign, isWorldId } from "@/lib/children";
import { addChild, changeWorld, loadFamily, removeChild, setBirthday, type Result } from "@/lib/data";
import { useQuery } from "@/lib/use-query";

export default function Profil() {
  const router = useRouter();
  const { email } = useSession();
  const { data, reload } = useQuery(loadFamily, "famille");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  if (!data) return <Loading />;
  const { children, counts } = data;
  const errorMessage = data.error
    ? "Ta famille n’a pas pu être chargée. Recharge la page dans un instant."
    : message?.kind === "error"
      ? message.text
      : null;

  async function run(action: Promise<Result>, success?: string) {
    const result = await action;
    if (result.ok) {
      setMessage(success ? { kind: "ok", text: success } : null);
      reload();
    } else {
      setMessage({ kind: "error", text: result.error });
    }
  }

  const field = (form: FormData, name: string) => String(form.get(name) ?? "");

  return (
    <>
      <PageHeader title="Profil" subtitle="Ta famille et ton compte." />

      {errorMessage && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          {errorMessage}
        </p>
      )}
      {message?.kind === "ok" && !errorMessage && (
        <p role="status" className="rounded-3xl bg-mint p-4 font-bold text-teal-ink">
          {message.text}
        </p>
      )}

      <section aria-labelledby="famille" className="flex flex-col gap-3">
        <div>
          <h2 id="famille" className="text-xl font-bold">
            Ma famille
          </h2>
          <p className="mt-1 text-ink-muted">
            Chaque enfant a son monde et sa constellation : un animal qui se dessine, étoile après étoile, à chaque
            pépite que tu lui dédies. Quand il est complet, un nouvel animal arrive.
          </p>
        </div>

        {children.map((child) => {
          const world = WORLDS[child.world];
          const progress = childProgress(child, counts[child.id] ?? 0);
          const sign = childSign(child);
          return (
            <article
              key={child.id}
              aria-labelledby={`enfant-${child.id}`}
              className="rounded-[28px] border border-outline-soft p-4"
              style={{ background: `linear-gradient(135deg, ${world.tint}, var(--card))` }}
            >
              <div className="flex items-center gap-4">
                <div className="size-24 flex-none">
                  <ConstellationSvg
                    shape={progress.shape}
                    lit={progress.lit}
                    color={child.color}
                    label={`${progress.shape.name} de ${child.name}, ${progress.lit} étoile${progress.lit > 1 ? "s" : ""} sur ${progress.total}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 id={`enfant-${child.id}`} className="font-quote text-2xl font-bold">
                    {child.name} <span aria-hidden="true">{world.emoji}</span>
                  </h3>
                  <p className="text-sm text-ink-muted">
                    {world.name} · {progress.shape.name} ·{" "}
                    {progress.complete ? "complet !" : `${progress.lit}/${progress.total} étoiles`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <form
                      action={(form) => {
                        const world = field(form, "world");
                        if (isWorldId(world)) return run(changeWorld(field(form, "id"), world));
                      }}
                    >
                      <input type="hidden" name="id" value={child.id} />
                      <input type="hidden" name="world" value={child.world} />
                      <button type="submit" className="rounded-full border border-outline-soft bg-card px-3 py-1.5 text-sm font-bold">
                        Changer de monde
                      </button>
                    </form>
                    <ConfirmForm
                      action={(form) => run(removeChild(field(form, "id")))}
                      message={`Retirer ${child.name} ? Ses pépites seront aussi supprimées, définitivement.`}
                    >
                      <input type="hidden" name="id" value={child.id} />
                      <button type="submit" className="rounded-full border border-outline-soft bg-card px-3 py-1.5 text-sm font-bold text-danger">
                        Retirer
                      </button>
                    </ConfirmForm>
                  </div>
                </div>
              </div>
              <form
                action={(form) => run(setBirthday(field(form, "id"), field(form, "birth_day"), field(form, "birth_month")))} className="mt-3 flex flex-col gap-2 rounded-2xl bg-card/70 p-3">
                <input type="hidden" name="id" value={child.id} />
                <p className="text-sm font-bold">Anniversaire</p>
                <BirthdayFields day={child.birthDay} month={child.birthMonth} idPrefix={`anniv-${child.id}`} />
                {sign ? (
                  <p className="text-sm text-ink-muted">
                    <span aria-hidden="true">{sign.symbol}</span> {sign.name} · {sign.tip}
                  </p>
                ) : (
                  <p className="text-sm text-ink-muted">
                    Avec sa date, la constellation de son signe devient son premier astre.
                  </p>
                )}
                <button type="submit" className="w-fit rounded-full border border-outline-soft bg-card px-3 py-1.5 text-sm font-bold">
                  Enregistrer l’anniversaire
                </button>
              </form>
              {progress.completed.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-ink-muted">
                    Collection : {progress.completed.length} constellation{progress.completed.length > 1 ? "s" : ""}
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {progress.completed.slice(0, 24).map((shape, index) => (
                      <li key={`${shape.name}-${index}`} className="size-11">
                        <ConstellationSvg
                          shape={shape}
                          lit={shape.points.length}
                          color={child.color}
                          label={shape.name}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}

        <form
          action={(form) =>
            run(
              addChild({
                name: field(form, "name"),
                world: field(form, "world"),
                day: field(form, "birth_day"),
                month: field(form, "birth_month"),
                count: children.length,
              }),
              "Un nouveau petit astre rejoint ton ciel ✨",
            )
          } className="flex flex-col gap-3 rounded-[28px] border border-outline-soft bg-surface-container p-4">
          <h3 className="font-bold">Ajouter un enfant</h3>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Prénom ou surnom</span>
            <input
              name="name"
              required
              maxLength={20}
              autoComplete="off"
              className="rounded-2xl border-2 border-outline-soft bg-card px-3 py-2.5 text-lg"
            />
          </label>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-ink-muted">Son anniversaire (facultatif)</p>
            <BirthdayFields day={null} month={null} idPrefix="nouvel-enfant" />
          </div>
          <fieldset>
            <legend className="text-sm text-ink-muted">Son monde</legend>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {WORLD_IDS.map((id, index) => (
                <label
                  key={id}
                  className="flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl border-2 border-outline-soft bg-card px-2 py-2 text-sm font-bold has-[:checked]:border-[#CFE3F5] has-[:checked]:bg-sky has-[:checked]:text-sky-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent"
                >
                  <input type="radio" name="world" value={id} defaultChecked={index === 0} className="sr-only" />
                  <span aria-hidden="true" className="text-xl">
                    {WORLDS[id].emoji}
                  </span>
                  {WORLDS[id].name}
                </label>
              ))}
            </div>
          </fieldset>
          <SubmitButton label="Ajouter" pendingLabel="Ajout…" />
        </form>
      </section>

      <section aria-labelledby="compte" className="flex flex-col gap-3">
        <h2 id="compte" className="text-xl font-bold">
          Mon compte
        </h2>
        <div className="rounded-3xl border border-outline-soft bg-surface-container p-4">
          <p className="text-sm text-ink-muted">Connecté·e avec</p>
          <p className="font-bold break-all">{email ?? "ton compte"}</p>
        </div>
        <p className="text-ink-muted">
          Tes pépites, ta famille et tes séances de respiration sont enregistrées sur ton compte. Toi seul·e peux les
          voir.
        </p>
        <form
          action={async () => {
            const ok = await signOut();
            router.replace(ok ? "/connexion/?deconnexion=1" : "/connexion/?erreur=deconnexion");
          }}
        >
          <SubmitButton label="Se déconnecter" pendingLabel="Déconnexion…" />
        </form>
      </section>
    </>
  );
}
