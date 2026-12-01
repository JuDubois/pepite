"use client";

import Link from "next/link";
import { useState } from "react";
import { RHYTHMS, SUGGESTED_DURATION, SUGGESTED_RHYTHM } from "@/lib/breathing";
import {
  PERIOD_GREETING,
  PERIODS,
  PLANET_MESSAGES,
  localDayKey,
} from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import Icon from "./Icon";
import PepiteCard, { type PepiteRow } from "./PepiteCard";
import Planet from "./Planet";

type HomeViewProps = {
  welcome: boolean;
  loadFailed: boolean;
  recentPepites: PepiteRow[];
  pepiteCount: number;
  pepiteTimes: string[];
  breathTimes: string[];
};

// Série de jours où l’on a respiré ET noté une pépite. Comme dans le
// prototype, un seul jour manqué ne casse pas la série ; deux, si.
function streakOf(pepiteDays: Set<string>, breathDays: Set<string>, now: Date) {
  const today = localDayKey(now);
  const cursor = new Date(now);
  let streak = 0;
  let missed = 0;

  for (let i = 0; i < 120; i++) {
    const key = localDayKey(cursor);
    if (pepiteDays.has(key) && breathDays.has(key)) {
      streak++;
      missed = 0;
    } else if (key !== today) {
      missed++;
      if (missed >= 2) break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export default function HomeView({
  welcome,
  loadFailed,
  recentPepites,
  pepiteCount,
  pepiteTimes,
  breathTimes,
}: HomeViewProps) {
  // Null pendant le rendu serveur : tout ce qui dépend de l’heure locale
  // n’est affiché qu’une fois sur l’appareil.
  const period = usePeriod();
  const [messageIndex, setMessageIndex] = useState(0);

  const now = new Date();
  const today = period ? localDayKey(now) : null;
  const todayPepites = today
    ? recentPepites.filter((pepite) => localDayKey(new Date(pepite.created_at)) === today)
    : [];
  const pepiteDays = new Set(pepiteTimes.map((iso) => localDayKey(new Date(iso))));
  const breathDays = new Set(breathTimes.map((iso) => localDayKey(new Date(iso))));
  const notedToday = today ? pepiteDays.has(today) : false;
  const breathedToday = today ? breathDays.has(today) : false;
  const streak = period ? streakOf(pepiteDays, breathDays, now) : 0;

  const rhythm = period ? SUGGESTED_RHYTHM[period] : "46";
  const duration = period ? SUGGESTED_DURATION[period] : 1;
  const messages = period ? PLANET_MESSAGES[period] : [];
  const time = period
    ? `${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`
    : "";

  return (
    <>
      <header className="flex items-center gap-3">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-sun text-sun-ink">
          <Icon name="star" size={20} />
        </span>
        <div className="flex-1">
          <p className="font-display text-xl leading-tight font-extrabold">
            Pépite <span className="text-sun-strong">✦</span>
          </p>
          <p className="text-sm text-ink-muted">Mon Monde</p>
        </div>
        {period && (
          <span
            className="rounded-full border border-outline-soft bg-card px-3 py-1.5 text-sm font-bold"
            aria-label={`Série de ${streak} jour${streak > 1 ? "s" : ""}`}
          >
            ✦ {streak}
          </span>
        )}
        <Link
          href="/profil"
          aria-label="Profil"
          className="grid size-10 flex-none place-items-center rounded-full bg-sun-strong text-surface"
        >
          <Icon name="user" size={18} />
        </Link>
      </header>

      {welcome && (
        <p role="status" className="rounded-3xl bg-mint p-4">
          Bienvenue ! Ton compte est prêt et tu es connecté·e.
        </p>
      )}

      {loadFailed && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          Tes pépites n’ont pas pu être chargées. Recharge la page dans un instant.
        </p>
      )}

      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]" aria-label="Moments de la journée">
        {PERIODS.map((item) => {
          const current = item.id === period;
          return (
            <li
              key={item.id}
              aria-current={current ? "time" : undefined}
              className={`flex flex-none items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold ${
                current
                  ? "border-transparent bg-sun text-sun-ink"
                  : "border-outline-soft bg-card text-ink-muted"
              }`}
            >
              <Icon name={item.id === "s" || item.id === "n" ? "moon" : "sun"} size={15} />
              {item.label} {item.hours}
              {current && <span aria-hidden="true">•</span>}
            </li>
          );
        })}
      </ul>

      {period && (
        <p className="flex items-start gap-3 rounded-3xl bg-surface-container p-3.5 text-sm">
          <span className="grid size-8 flex-none place-items-center rounded-full bg-sun text-sun-ink">
            <Icon name="sparkles" size={16} />
          </span>
          <span>
            <b>{time}</b> • {PERIOD_GREETING[period]}
          </span>
        </p>
      )}

      <section aria-label="Ta planète" className="rounded-[32px] bg-surface-container p-3">
        {period ? (
          <Planet period={period} pepiteCount={pepiteCount} />
        ) : (
          <div className="aspect-[300/260]" />
        )}
        {period && (
          <button
            type="button"
            onClick={() => setMessageIndex((index) => (index + 1) % messages.length)}
            className="mx-auto -mt-4 block w-[85%] rounded-3xl bg-card px-4 py-3 text-center text-sm font-semibold shadow-sm"
          >
            {messages[messageIndex % messages.length]}
            <span className="sr-only"> (toucher pour un autre message)</span>
          </button>
        )}
      </section>

      <section aria-labelledby="pepites-du-jour" className="flex flex-col gap-3">
        <h2 id="pepites-du-jour" className="font-display text-xl font-bold">
          Les pépites du jour{" "}
          {period && (
            <span className="text-base text-sun-strong">
              ({todayPepites.length} trouvée{todayPepites.length > 1 ? "s" : ""})
            </span>
          )}
        </h2>
        {period && todayPepites.length > 0 && (
          <ul className="flex flex-col gap-2.5">
            {todayPepites.slice(0, 3).map((pepite, index) => (
              <PepiteCard key={pepite.id} pepite={pepite} index={index} />
            ))}
          </ul>
        )}
        {period && todayPepites.length === 0 && (
          <p className="text-ink-muted">
            Aucune pépite pour le moment. La première est la plus douce à trouver.
          </p>
        )}
        <Link
          href="/pepites/nouvelle"
          className="flex items-center justify-center gap-3 rounded-full bg-sun px-5 py-4 text-center font-display font-bold text-sun-ink shadow-[0_8px_22px_rgba(180,140,0,0.18)]"
        >
          <Icon name="plus" size={22} />
          Noter une nouvelle pépite sans pression
        </Link>
      </section>

      {period && (
        <section aria-labelledby="souffle" className="rounded-[28px] bg-surface-container p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-sky text-sky-ink">
              <Icon name="wind" size={20} />
            </span>
            <div className="flex-1">
              <h2 id="souffle" className="font-display text-lg leading-tight font-bold">
                Le Souffle du jour
              </h2>
              <p className="text-sm text-ink-muted">
                {duration} min de cohérence cardiaque, rythme {RHYTHMS[rhythm].label}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-3xl bg-card p-3">
            <p className="flex-1 text-sm">
              <b className="block">Inspire doucement</b>
              {RHYTHMS[rhythm].phases[0]} secondes, puis laisse l’air repartir.
            </p>
            <Link
              href={`/respiration?rythme=${rhythm}&duree=${duration}`}
              className="flex items-center gap-1.5 rounded-full bg-action px-4 py-2.5 text-sm font-bold text-action-ink"
            >
              <Icon name="play" size={14} />
              Respirer
            </Link>
          </div>
        </section>
      )}

      {period && (
        <section aria-labelledby="ma-journee" className="rounded-[28px] bg-card p-4 shadow-sm">
          <h2 id="ma-journee" className="font-display text-xs font-bold tracking-wider text-ink-muted uppercase">
            Ta journée, sans pression
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            <li>
              <Link
                href="/respiration"
                className={`flex items-center gap-2 rounded-2xl p-3 font-bold ${breathedToday ? "bg-mint" : "bg-surface-container"}`}
              >
                <span className="grid size-6 place-items-center rounded-full border-2 border-current">
                  {breathedToday && <Icon name="check" size={14} />}
                </span>
                Respirer
                <span className="sr-only">{breathedToday ? " : fait aujourd’hui" : " : pas encore fait"}</span>
              </Link>
            </li>
            <li>
              <Link
                href="/pepites/nouvelle"
                className={`flex items-center gap-2 rounded-2xl p-3 font-bold ${notedToday ? "bg-mint" : "bg-surface-container"}`}
              >
                <span className="grid size-6 place-items-center rounded-full border-2 border-current">
                  {notedToday && <Icon name="check" size={14} />}
                </span>
                Une pépite
                <span className="sr-only">{notedToday ? " : faite aujourd’hui" : " : pas encore faite"}</span>
              </Link>
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-muted">
            Respirer et noter une pépite le même jour allonge ta série. Un jour manqué ne la casse pas.
          </p>
        </section>
      )}
    </>
  );
}
