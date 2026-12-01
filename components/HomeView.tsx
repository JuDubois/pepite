"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveCheckin, type CheckinChange } from "@/app/(app)/checkin-actions";
import { RHYTHMS, SUGGESTED_DURATION, SUGGESTED_RHYTHM } from "@/lib/breathing";
import { peacePercent, type Checkin } from "@/lib/checkin";
import { WORLDS, childProgress, childSign, type Child } from "@/lib/children";
import { GENTLE_QUOTES, PERIOD_TEXT, localDayKey, serenityLevel } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import ConstellationSvg from "./ConstellationSvg";
import { CheckinCard, HardDayCard } from "./DayCheckin";
import DayConstellation from "./DayConstellation";
import Icon from "./Icon";
import PepiteCard, { type PepiteRow } from "./PepiteCard";

type HomeViewProps = {
  welcome: boolean;
  loadFailed: boolean;
  recentPepites: PepiteRow[];
  pepiteTimes: string[];
  breathTimes: string[];
  kids: Child[];
  kidCounts: Record<string, number>;
  checkins: Checkin[];
};

// Enfants dont l’anniversaire tombe aujourd’hui ou dans les 3 jours passés.
function recentBirthdays(kids: Child[], now: Date) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return kids.filter((kid) => {
    if (!kid.birthMonth || !kid.birthDay) return false;
    return [now.getFullYear(), now.getFullYear() - 1].some((year) => {
      const birthday = new Date(year, kid.birthMonth! - 1, kid.birthDay!);
      const daysSince = Math.round((startOfToday.getTime() - birthday.getTime()) / 86_400_000);
      return daysSince >= 0 && daysSince <= 3;
    });
  });
}


export default function HomeView({
  welcome,
  loadFailed,
  recentPepites,
  pepiteTimes,
  breathTimes,
  kids,
  kidCounts,
  checkins,
}: HomeViewProps) {
  // Null pendant le rendu serveur : tout ce qui dépend de l’heure locale
  // n’est affiché qu’une fois sur l’appareil.
  const period = usePeriod();
  const text = PERIOD_TEXT[period ?? "j"];
  // Filtre « Tous », « Moi » ou l’identifiant d’un enfant.
  const [who, setWho] = useState<string>("all");
  // Réponses du check-in affichées tout de suite, avant la réponse du serveur.
  const [pendingCheckin, setPendingCheckin] = useState<Partial<Checkin>>({});
  const [checkinFailed, setCheckinFailed] = useState(false);
  const [, startTransition] = useTransition();
  const kidsById = new Map(kids.map((kid) => [kid.id, kid]));

  const now = new Date();
  const today = period ? localDayKey(now) : null;
  const todayPepites = today
    ? recentPepites.filter(
        (pepite) =>
          localDayKey(new Date(pepite.created_at)) === today &&
          (who === "all" || (who === "me" ? !pepite.child_id : pepite.child_id === who)),
      )
    : [];
  const pepiteDays = new Set(pepiteTimes.map((iso) => localDayKey(new Date(iso))));
  const breathDays = new Set(breathTimes.map((iso) => localDayKey(new Date(iso))));
  const activeDays = new Set([...pepiteDays, ...breathDays]).size;
  const serenity = serenityLevel(activeDays);
  const night = period === "s" || period === "n";

  const savedToday = checkins.find((checkin) => checkin.day === today);
  const todayCheckin: Checkin = {
    day: today ?? "",
    sleep: null,
    moodMorning: null,
    moodEvening: null,
    hardDay: false,
    ...savedToday,
    ...pendingCheckin,
  };
  const hardDay = todayCheckin.hardDay;
  const peace = peacePercent(checkins.map((checkin) => (checkin.day === today ? todayCheckin : checkin)));

  function changeCheckin(change: CheckinChange) {
    if (!today) return;
    const key = { sleep: "sleep", mood_morning: "moodMorning", mood_evening: "moodEvening", hard_day: "hardDay" }[
      change.field
    ] as keyof Checkin;
    setPendingCheckin((current) => ({ ...current, [key]: change.value }));
    setCheckinFailed(false);
    startTransition(async () => {
      const result = await saveCheckin(today, change).catch(() => ({ ok: false }));
      if (!result.ok) setCheckinFailed(true);
    });
  }

  const rhythm = period ? (hardDay ? "46" : SUGGESTED_RHYTHM[period]) : "46";
  const duration = period ? (hardDay ? 1 : SUGGESTED_DURATION[period]) : 1;
  const sparkCount = todayPepites.length;
  const birthdays = period ? recentBirthdays(kids, now) : [];

  return (
    <>
      <header className="flex items-center gap-3">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#F9D3E3,#D6CCF8)] text-[#6B4FD0] shadow-[0_6px_16px_rgba(120,90,220,0.2)]">
          <Icon name="sparkles" size={20} />
        </span>
        <p className="flex-1 font-display text-2xl font-semibold">
          Pépite <span className="text-base text-gold">✦</span>
        </p>
        <Link
          href="/profil"
          aria-label="Profil"
          className="grid size-10 flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#59527F,#8F85BF)] text-white"
        >
          <Icon name="user" size={18} />
        </Link>
      </header>

      {welcome && (
        <p role="status" className="rounded-3xl bg-mint p-4 text-teal-ink">
          Bienvenue ! Ton compte est prêt et tu es connecté·e.
        </p>
      )}

      {loadFailed && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          Tes pépites n’ont pas pu être chargées. Recharge la page dans un instant.
        </p>
      )}

      {period && (
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[32px] leading-tight font-semibold">
            {text.title} <span className="text-gold">✨</span>
          </h1>
          <p className="font-quote text-xl text-ink-muted italic">
            {sparkCount === 0
              ? "Il s’éveille tout doucement."
              : `${sparkCount} étincelle${sparkCount > 1 ? "s" : ""} y brille${sparkCount > 1 ? "nt" : ""} déjà.`}
          </p>
        </div>
      )}

      {period && hardDay && (
        <HardDayCard
          messageIndex={new Date().getDate()}
          onEnd={() => changeCheckin({ field: "hard_day", value: false })}
        />
      )}

      {birthdays.map((kid) => {
        const sign = childSign(kid)!;
        return (
          <section
            key={kid.id}
            aria-labelledby={`anniversaire-${kid.id}`}
            className="flex flex-col items-center gap-2 rounded-[28px] border border-[#F5E1A4] bg-[#FFF6DA] p-4 text-center text-[#3A2A10]"
          >
            <h2 id={`anniversaire-${kid.id}`} className="text-xl font-bold">
              🎂 Anniversaire de {kid.name} !
            </h2>
            <div className="size-36">
              <ConstellationSvg shape={sign} lit={sign.points.length} color={kid.color} label={`${sign.name}, en cadeau`} />
            </div>
            <p className="font-quote text-xl font-bold">
              {sign.symbol} {sign.name} s’allume en cadeau.
            </p>
            <p className="font-quote text-lg italic">{sign.legend}</p>
            <p className="text-sm">🔭 {sign.tip}</p>
          </section>
        );
      })}

      {kids.length > 0 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Filtrer par personne">
          {[
            { id: "all", label: "✨ Tous", color: null },
            { id: "me", label: "Moi", color: null },
            ...kids.map((kid) => ({ id: kid.id, label: kid.name, color: kid.color })),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={who === item.id}
              onClick={() => setWho(item.id)}
              className={`flex flex-none items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold ${
                who === item.id ? "border-[#CFE3F5] bg-sky text-sky-ink" : "border-outline-soft bg-card text-ink-muted"
              }`}
            >
              {item.color && <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: item.color }} />}
              {item.label}
            </button>
          ))}
        </div>
      )}

      {period ? <DayConstellation pepites={[...todayPepites].reverse()} /> : <div className="h-64 rounded-[30px] bg-vault" />}

      <Link
        href="/pepites/nouvelle"
        className="bg-cta flex items-center justify-center gap-2 rounded-full border border-white/40 px-5 py-4 font-display font-semibold whitespace-nowrap text-cta-ink shadow-[0_8px_22px_rgba(110,160,150,0.18)]"
      >
        <span className="text-gold">✦</span>
        Déposer une nouvelle pépite
        <span className="font-quote italic text-sm opacity-60">| +1 étincelle</span>
      </Link>

      {period && <CheckinCard
          checkin={todayCheckin}
          period={period}
          justAnsweredShortNight={pendingCheckin.sleep === 1 && pendingCheckin.hardDay === undefined}
          onChange={changeCheckin}
        />}
      {checkinFailed && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          Ta réponse n’a pas pu être enregistrée. Réessaie dans un instant.
        </p>
      )}

      {period && (
        <section aria-labelledby="jauge" className="rounded-[28px] border border-outline-soft bg-surface-container p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 flex-none place-items-center rounded-full border border-outline-soft bg-card text-[#8A5A7A]">
              <Icon name="flower" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="jauge" className="text-lg leading-tight font-bold">
                {night ? "Votre voûte d’apaisement" : "Votre jauge de sérénité"}
              </h2>
              <p className="text-xs text-ink-muted">Baromètre intérieur sans aucun jugement</p>
            </div>
            <span className="flex-none rounded-2xl border border-outline-soft bg-accent-soft px-2.5 py-1.5 text-center text-xs leading-tight font-bold text-accent">
              Niveau {serenity.level}
              <br />
              {serenity.name}
            </span>
          </div>
          <div className="mt-4 flex justify-between gap-2 text-xs text-ink-muted">
            <span className="font-quote italic text-sm">
              {activeDays} jour{activeDays > 1 ? "s" : ""} pris pour toi
            </span>
            <span className="font-bold text-teal-ink">
              {peace !== null
                ? `✦ ${peace}% de paix`
                : serenity.daysLeft
                  ? `✦ ${serenity.daysLeft} j avant le niveau suivant`
                  : "✦ Voûte complète"}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-outline-soft">
            <i className="bg-bar block h-full rounded-full" style={{ width: `${Math.max(4, Math.round(serenity.progress * 100))}%` }} />
          </div>
          <p className="mt-3 font-quote italic text-[15px] text-ink-muted">« {GENTLE_QUOTES[activeDays % GENTLE_QUOTES.length]} »</p>
        </section>
      )}

      <section aria-labelledby="pepites-du-jour" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <h2 id="pepites-du-jour" className="min-w-0 flex-1 text-xl leading-tight font-bold">
            Les Pépites du Jour
          </h2>
          {period && (
            <span className="flex-none rounded-full border border-[#F5E1A4] bg-[#FFF6DA] px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#8A5A00]">
              {sparkCount} trouvée{sparkCount > 1 ? "s" : ""} ✨
            </span>
          )}
          <Link href="/pepites" className="flex-none font-quote text-[15px] whitespace-nowrap text-accent italic">
            Tout voir →
          </Link>
        </div>
        {period && sparkCount > 0 && (
          <ul className="flex flex-col gap-3">
            {todayPepites.slice(0, 3).map((pepite, index) => (
              <PepiteCard
                key={pepite.id}
                pepite={pepite}
                index={index}
                child={pepite.child_id ? kidsById.get(pepite.child_id) : null}
              />
            ))}
          </ul>
        )}
        {period && sparkCount === 0 && (
          <p className="font-quote italic text-lg text-ink-muted">
            Aucune pépite pour le moment. La première est la plus douce à trouver.
          </p>
        )}
      </section>

      {kids.length > 0 && (
        <section aria-labelledby="petits-astres" className="flex flex-col gap-3">
          <h2 id="petits-astres" className="text-xl font-bold">
            Tes petits astres
          </h2>
          <ul className="grid grid-cols-2 gap-3">
            {kids.map((kid) => {
              const progress = childProgress(kid, kidCounts[kid.id] ?? 0);
              return (
                <li
                  key={kid.id}
                  className="flex flex-col gap-2 rounded-[26px] border border-outline-soft p-3"
                  style={{ background: `linear-gradient(160deg, ${WORLDS[kid.world].tint}, var(--card))` }}
                >
                  <div className="aspect-square">
                    <ConstellationSvg
                      shape={progress.shape}
                      lit={progress.lit}
                      color={kid.color}
                      label={`${progress.shape.name} de ${kid.name}, ${progress.lit} étoile${progress.lit > 1 ? "s" : ""} sur ${progress.total}`}
                    />
                  </div>
                  <div>
                    <p className="font-quote text-xl leading-tight font-bold">
                      {kid.name} <span aria-hidden="true">{WORLDS[kid.world].emoji}</span>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {progress.shape.name} · {progress.complete ? "complet !" : `${progress.lit}/${progress.total} étoiles`}
                    </p>
                  </div>
                  <Link
                    href={`/pepites/nouvelle?pour=${kid.id}`}
                    className="rounded-full border border-outline-soft bg-card px-3 py-2 text-center text-sm font-bold"
                  >
                    + Une pépite
                    <span className="sr-only"> pour {kid.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {period && (
        <section
          aria-labelledby="souffle"
          className="flex items-center gap-3 rounded-[28px] border border-outline-soft bg-card p-4 shadow-soft"
        >
          <span className="grid size-14 flex-none place-items-center rounded-full border-[5px] border-outline-soft border-t-[#6FE0C8] border-r-[#6FE0C8] text-teal-ink">
            <Icon name="wind" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="souffle" className="font-quote text-[21px] leading-tight font-bold">
              Le Souffle <span className="whitespace-nowrap">Céleste <span className="text-gold">✦</span></span>
            </h2>
            <p className="font-quote italic text-[15px] text-ink-muted">
              {duration} min de respiration apaisante, {RHYTHMS[rhythm].label}
            </p>
          </div>
          <Link
            href={`/respiration?rythme=${rhythm}&duree=${duration}`}
            className="bg-cta flex flex-none items-center gap-1.5 rounded-full px-4 py-3 text-sm font-bold text-cta-ink"
          >
            <Icon name="play" size={14} />
            Respirer
          </Link>
        </section>
      )}

      {period && (
        <section className="flex items-center gap-3 rounded-[28px] border border-outline-soft bg-surface-container p-4">
          <span className="grid size-12 flex-none place-items-center rounded-full border border-[#CFE3F5] bg-sky text-sky-ink">
            <Icon name="cloud" size={22} />
          </span>
          <div>
            <h2 className="text-lg leading-snug font-bold">Un ciel sans attente ni jugement</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Chaque souffle déposé ici allège votre journée de parent. Même la plus humble étincelle éclaire
              l’obscurité.
            </p>
            {!hardDay && (
              <button
                type="button"
                onClick={() => changeCheckin({ field: "hard_day", value: true })}
                className="mt-2 text-sm font-bold text-sky-ink underline underline-offset-4"
              >
                Journée dure ou nuit courte ?
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
