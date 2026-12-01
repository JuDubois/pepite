"use client";

import Link from "next/link";
import { useState } from "react";
import { deletePepite } from "@/app/(app)/pepites/actions";
import type { Child } from "@/lib/children";
import { PERIOD_TEXT, localDayKey } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import Icon from "./Icon";
import PepiteCard, { type PepiteRow } from "./PepiteCard";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function seedOf(text: string) {
  let seed = 0;
  for (const char of text) seed = (seed * 31 + char.charCodeAt(0)) % 9973;
  return seed;
}

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

// Emplacements des constellations dans la voûte (x, y, largeur, hauteur).
const SLOTS = [
  [8, 10, 40, 34],
  [56, 8, 36, 30],
  [10, 54, 36, 28],
  [54, 48, 38, 32],
] as const;

type DayGroup = { key: string; items: PepiteRow[] };

function dayLabel(key: string, today: string, yesterday: string, long = false) {
  if (key === today) return "Aujourd’hui";
  if (key === yesterday) return "Hier";
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(
    "fr-FR",
    long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" },
  );
}

type PepitesViewProps = {
  pepites: PepiteRow[];
  kids: Child[];
  justAdded: boolean;
  errorMessage: string | null;
};

type FilterOption = { id: string; label: string; color: string | null; match: (pepite: PepiteRow) => boolean };

export default function PepitesView({ pepites, kids, justAdded, errorMessage }: PepitesViewProps) {
  const period = usePeriod();
  const [monthOffset, setMonthOffset] = useState(0);
  const [filterId, setFilterId] = useState("all");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const text = PERIOD_TEXT[period ?? "j"];

  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const monthKey = localDayKey(month).slice(0, 7);
  const today = localDayKey(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = localDayKey(yesterdayDate);

  // Tant que l’horloge de l’appareil n’est pas connue, rien n’est classé par jour.
  const inMonth = period
    ? pepites.filter((pepite) => localDayKey(new Date(pepite.created_at)).startsWith(monthKey))
    : [];
  const kidsById = new Map(kids.map((kid) => [kid.id, kid]));
  // Avec des enfants, on filtre par personne (comme la maquette) ; sinon par format.
  const filters: FilterOption[] = [
    { id: "all", label: kids.length ? "✨ Tous" : "✨ Toutes", color: null, match: () => true },
    ...(kids.length
      ? [
          { id: "me", label: "Moi", color: null, match: (pepite: PepiteRow) => !pepite.child_id },
          ...kids.map((kid) => ({
            id: kid.id,
            label: kid.name,
            color: kid.color,
            match: (pepite: PepiteRow) => pepite.child_id === kid.id,
          })),
        ]
      : [...new Set(inMonth.map((pepite) => pepite.format))].map((name) => ({
          id: `format:${name}`,
          label: name,
          color: null,
          match: (pepite: PepiteRow) => pepite.format === name,
        }))),
  ];
  const activeFilter = filters.find((item) => item.id === filterId) ?? filters[0];
  const visible = inMonth.filter(activeFilter.match);
  const starColor = kidsById.get(activeFilter.id)?.color ?? "#FFD76A";

  const groups: DayGroup[] = [];
  for (const pepite of visible) {
    const key = localDayKey(new Date(pepite.created_at));
    const last = groups.at(-1);
    if (last?.key === key) last.items.push(pepite);
    else groups.push({ key, items: [pepite] });
  }

  const skyGroups = groups.slice(0, SLOTS.length);
  const selected = groups.find((group) => group.key === selectedDay) ?? null;

  function changeMonth(step: number) {
    setMonthOffset((offset) => Math.min(0, offset + step));
    setFilterId("all");
    setSelectedDay(null);
  }

  return (
    <>
      <header className="flex items-center gap-3">
        <span className="grid size-12 flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#F9D3E3,#D6CCF8)] text-[#6B4FD0]">
          <Icon name="sparkles" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="label-caps text-gold-ink">✦ {text.caps}</p>
          <p className="font-display text-xl leading-tight font-semibold">Galaxie des Pépites</p>
        </div>
      </header>

      <div className="flex items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 truncate rounded-full border border-[#F5E1A4] bg-[#FFF6DA] px-3 py-2 text-xs font-bold text-gold-ink">
          <Icon name="moon" size={14} />
          {text.mood}
        </p>
        <div className="flex flex-none items-center gap-1 rounded-full border border-outline-soft bg-card px-1 py-1">
          <button
            type="button"
            aria-label="Mois précédent"
            onClick={() => changeMonth(-1)}
            className="grid size-8 place-items-center rounded-full text-ink-muted"
          >
            <Icon name="left" size={16} />
          </button>
          <b className="min-w-24 text-center text-sm" aria-live="polite">
            {MONTHS[month.getMonth()]}
          </b>
          <button
            type="button"
            aria-label="Mois suivant"
            disabled={monthOffset === 0}
            onClick={() => changeMonth(1)}
            className="grid size-8 place-items-center rounded-full text-ink-muted disabled:opacity-30"
          >
            <Icon name="right" size={16} />
          </button>
        </div>
      </div>

      <div>
        <h1 className="font-display text-[32px] leading-tight font-semibold">
          La Voûte Apaisante <span className="text-gold">✦</span>
        </h1>
        <p className="mt-1 text-ink-muted">
          <b className="text-teal-ink">
            {inMonth.length} étincelle{inMonth.length > 1 ? "s" : ""} déposée{inMonth.length > 1 ? "s" : ""}
          </b>{" "}
          en {MONTHS[month.getMonth()].toLowerCase()}, {groups.length} constellation{groups.length > 1 ? "s" : ""} douce
          {groups.length > 1 ? "s" : ""}.
        </p>
      </div>

      {justAdded && (
        <p role="status" className="rounded-3xl bg-mint p-4 font-bold text-teal-ink">
          Pépite ajoutée ✨ Une nouvelle étoile brille dans ton ciel.
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          {errorMessage}
        </p>
      )}

      {filters.length > 2 && (
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
          role="group"
          aria-label={kids.length ? "Filtrer par personne" : "Filtrer par format"}
        >
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={activeFilter.id === item.id}
              onClick={() => {
                setFilterId(item.id);
                setSelectedDay(null);
              }}
              className={`flex flex-none items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold ${
                activeFilter.id === item.id
                  ? "border-[#CFE3F5] bg-sky text-sky-ink"
                  : "border-outline-soft bg-card text-ink-muted"
              }`}
            >
              {item.color && <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: item.color }} />}
              {item.label}
            </button>
          ))}
        </div>
      )}

      <section
        aria-label="Voûte de tes pépites : une constellation par jour"
        className="bg-vault relative h-[360px] overflow-hidden rounded-[30px] border border-white/10 text-[#EDE9FF] shadow-[0_18px_40px_rgba(40,30,110,0.3)]"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <circle
              key={i}
              className="animate-twinkle"
              style={{ animationDelay: `${(rnd(i) * 3).toFixed(1)}s` }}
              cx={(rnd(i * 3 + 1) * 100).toFixed(1)}
              cy={(rnd(i * 3 + 2) * 100).toFixed(1)}
              r={(0.18 + rnd(i) * 0.25).toFixed(2)}
              fill="#EDE9FF"
              opacity=".7"
            />
          ))}
        </svg>
        <span className="label-caps absolute top-3.5 left-3.5 flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 tracking-normal normal-case text-[#FFD76A]">
          ✦ Ciel protecteur
        </span>
        <span className="label-caps absolute top-3.5 right-3.5 flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 tracking-normal normal-case">
          <Icon name="moon" size={12} /> Voûte étoilée
        </span>

        {skyGroups.length === 0 && (
          <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-quote italic text-lg">
            Ton ciel attend sa première étoile.
          </p>
        )}

        {skyGroups.map((group, slot) => {
          const [left, top, width, height] = SLOTS[slot];
          const seed = seedOf(group.key);
          const count = Math.min(group.items.length, 7);
          const points = Array.from({ length: count }, (_, i) => ({
            x: 10 + ((i + 0.5) / count) * 80 + (rnd(seed + i) - 0.5) * 12,
            y: 18 + rnd(seed + i * 7 + 3) * 64,
          }));
          const active = group.key === selectedDay;
          return (
            <button
              key={group.key}
              type="button"
              aria-pressed={active}
              aria-label={`${dayLabel(group.key, today, yesterday, true)} : ${group.items.length} pépite${group.items.length > 1 ? "s" : ""}`}
              onClick={() => setSelectedDay(active ? null : group.key)}
              className="absolute rounded-3xl"
              style={{ left: `${left}%`, top: `${top + 8}%`, width: `${width}%`, height: `${height}%` }}
            >
              <svg viewBox="0 0 100 100" className="size-full overflow-visible" aria-hidden="true">
                {active && <ellipse cx="50" cy="50" rx="52" ry="46" fill="#C9B8FF" opacity=".16" />}
                {points.slice(1).map((point, i) => (
                  <line
                    key={i}
                    x1={points[i].x}
                    y1={points[i].y}
                    x2={point.x}
                    y2={point.y}
                    stroke="#EDE9FF"
                    strokeOpacity={active ? 0.9 : 0.55}
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                ))}
                {points.map((point, i) => (
                  <g key={i} className="animate-glow" style={{ animationDelay: `${i * 0.35}s` }}>
                    <circle cx={point.x} cy={point.y} r="9" fill={starColor} opacity=".18" />
                    <circle cx={point.x} cy={point.y} r={i === 0 ? 4.2 : 3} fill={i === 0 ? starColor : "#EDE9FF"} />
                  </g>
                ))}
              </svg>
              <span className="absolute inset-x-0 -bottom-4 text-center text-[11px] font-bold text-[#D8D3FF]">
                {dayLabel(group.key, today, yesterday)}
              </span>
            </button>
          );
        })}

        <p className="absolute inset-x-4 bottom-3 rounded-full bg-white/10 px-3 py-2 text-center text-xs text-[#D8D3FF]">
          {selected
            ? `${dayLabel(selected.key, today, yesterday, true)} · ${selected.items.length} étoile${selected.items.length > 1 ? "s" : ""}`
            : "Effleurez une constellation pour révéler sa poésie"}
        </p>
      </section>

      {selected && (
        <section aria-live="polite" className="rounded-[28px] border border-outline-soft bg-card p-4 shadow-soft">
          <p className="label-caps text-gold-ink">Constellation active</p>
          <h2 className="font-display text-xl font-semibold first-letter:uppercase">
            {dayLabel(selected.key, today, yesterday, true)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {selected.items.map((pepite) => (
              <li key={pepite.id} className="rounded-2xl bg-surface-container p-3 font-quote italic text-lg leading-snug">
                « {pepite.content} »
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-gold">
            {"★".repeat(Math.min(selected.items.length, 5))}{" "}
            <span className="text-ink-muted">
              {selected.items.length} étoile{selected.items.length > 1 ? "s" : ""} ancrée{selected.items.length > 1 ? "s" : ""}
            </span>
          </p>
        </section>
      )}

      <Link
        href="/pepites/nouvelle"
        className="bg-cta flex items-center justify-center gap-2.5 rounded-full border border-white/40 px-5 py-4 font-display text-lg font-semibold text-cta-ink shadow-[0_8px_22px_rgba(110,160,150,0.18)]"
      >
        <Icon name="star" size={20} />
        Allumer une nouvelle pépite
      </Link>

      {groups.map((group) => (
        <section key={group.key} aria-label={dayLabel(group.key, today, yesterday, true)} className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-semibold first-letter:uppercase">
            {dayLabel(group.key, today, yesterday, true)}
          </h2>
          <ul className="flex flex-col gap-3">
            {group.items.map((pepite, index) => (
              <PepiteCard
                key={pepite.id}
                pepite={pepite}
                index={index}
                child={pepite.child_id ? kidsById.get(pepite.child_id) : null}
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
                      className="grid size-9 place-items-center rounded-full text-ink-muted hover:text-danger"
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
