"use client";

import Link from "next/link";
import { useState } from "react";
import { deletePepite } from "@/app/(app)/pepites/actions";
import { localDayKey } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import Icon from "./Icon";
import PepiteCard, { type PepiteRow } from "./PepiteCard";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const STAR_SHAPE =
  "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)";

function dayHeading(key: string, today: string, yesterday: string) {
  if (key === today) return "Aujourd’hui";
  if (key === yesterday) return "Hier";
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

type PepitesViewProps = {
  pepites: PepiteRow[];
  justAdded: boolean;
  errorMessage: string | null;
};

export default function PepitesView({ pepites, justAdded, errorMessage }: PepitesViewProps) {
  const period = usePeriod();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = pepites.find((pepite) => pepite.id === selectedId);

  const groups: { key: string; items: PepiteRow[] }[] = [];
  if (period) {
    for (const pepite of pepites) {
      const key = localDayKey(new Date(pepite.created_at));
      const last = groups.at(-1);
      if (last?.key === key) last.items.push(pepite);
      else groups.push({ key, items: [pepite] });
    }
  }

  const now = new Date();
  const today = localDayKey(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = localDayKey(yesterdayDate);

  return (
    <>
      <header>
        <p className="font-display text-xs font-bold tracking-wider text-sun-strong uppercase">
          Voûte céleste
        </p>
        <h1 className="font-display text-3xl font-extrabold">Mes pépites</h1>
        <p className="mt-1 text-ink-muted">
          <b className="text-sun-strong">
            {pepites.length} étoile{pepites.length > 1 ? "s" : ""} scintillante{pepites.length > 1 ? "s" : ""}
          </b>{" "}
          dans ton ciel.
        </p>
      </header>

      {justAdded && (
        <p role="status" className="rounded-3xl bg-mint p-4 font-bold">
          Pépite ajoutée ✨ Une nouvelle étoile brille dans ton ciel.
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          {errorMessage}
        </p>
      )}

      <section
        aria-label="Ton ciel de pépites"
        className="relative h-72 overflow-hidden rounded-[30px] bg-[linear-gradient(165deg,#1B1740,#2D2470)] text-[#EDE9FF] shadow-[0_18px_40px_rgba(40,30,110,0.3)]"
      >
        {pepites.length === 0 ? (
          <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center">
            Ton ciel attend sa première étoile.
          </p>
        ) : (
          pepites.map((pepite, i) => {
            const size = 14 + (i % 3) * 4;
            return (
              <button
                key={pepite.id}
                type="button"
                aria-label={`Relire la pépite « ${pepite.format} »`}
                aria-pressed={pepite.id === selectedId}
                onClick={() => setSelectedId(pepite.id)}
                className="absolute bg-[#FFD76A] transition-opacity"
                style={{
                  clipPath: STAR_SHAPE,
                  left: `${(4 + rnd(i * 2 + 5) * 86).toFixed(0)}%`,
                  // Reste au-dessus de la légende en bas du ciel.
                  top: `${(5 + rnd(i * 2 + 6) * 68).toFixed(0)}%`,
                  width: size,
                  height: size,
                  opacity: pepite.id === selectedId ? 1 : 0.75,
                }}
              />
            );
          })
        )}
        <p className="absolute inset-x-4 bottom-3 rounded-full bg-white/10 px-3 py-2 text-center text-xs">
          {selected ? `« ${selected.content} »` : "Touche une étoile pour relire ta pépite"}
        </p>
      </section>

      <Link
        href="/pepites/nouvelle"
        className="flex items-center justify-center gap-3 rounded-full bg-sun px-5 py-4 font-display font-bold text-sun-ink"
      >
        <Icon name="sparkles" size={22} />
        Allumer une nouvelle pépite
      </Link>

      {groups.map((group) => (
        <section key={group.key} aria-label={dayHeading(group.key, today, yesterday)} className="flex flex-col gap-2.5">
          <h2 className="font-display text-lg font-bold first-letter:uppercase">
            {dayHeading(group.key, today, yesterday)}
          </h2>
          <ul className="flex flex-col gap-2.5">
            {group.items.map((pepite, index) => (
              <PepiteCard
                key={pepite.id}
                pepite={pepite}
                index={index}
                action={
                  <form
                    action={deletePepite}
                    onSubmit={(event) => {
                      if (!window.confirm("Supprimer définitivement cette pépite ?")) event.preventDefault();
                    }}
                  >
                    <input type="hidden" name="id" value={pepite.id} />
                    <button
                      type="submit"
                      aria-label={`Supprimer la pépite « ${pepite.content.slice(0, 40)} »`}
                      className="grid size-9 place-items-center rounded-full opacity-70 hover:opacity-100"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </form>
                }
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
