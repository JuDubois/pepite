"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Child } from "@/lib/children";
import { PERIOD_TEXT, localDayKey } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import type { PepiteRow } from "./PepiteCard";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Arrondi à 2 décimales : Math.sin et Math.cos peuvent différer au dernier
// chiffre entre serveur et navigateur.
function round(value: number) {
  return Math.round(value * 100) / 100;
}

// Étoile pleine à cinq branches, centrée sur 0,0.
const STAR_RADIUS = 10;
const STAR_POINTS = Array.from({ length: 10 }, (_, k) => {
  const angle = ((-90 + 36 * k) * Math.PI) / 180;
  const radius = k % 2 ? STAR_RADIUS * 0.48 : STAR_RADIUS;
  return `${round(Math.cos(angle) * radius)},${round(Math.sin(angle) * radius)}`;
}).join(" ");

// Couleurs définies dans globals.css : plus soutenues le jour, pastel la nuit.
const STAR_COLORS = Array.from({ length: 7 }, (_, i) => `var(--star-${i + 1})`);

// Places des étoiles : un petit tas, plus large au fond du bocal.
const ROW_SIZES = [7, 6, 6, 5, 4, 3, 2, 1];
// Chaque rangée se remplit depuis le centre, pour garder la forme d’un tas.
const STAR_SLOTS = ROW_SIZES.flatMap((count, row) =>
  Array.from({ length: count }, (_, index) => index)
    .sort((a, b) => Math.abs(a - (count - 1) / 2) - Math.abs(b - (count - 1) / 2) || a - b)
    .map((col) => {
      const i = row * 7 + col;
      return {
        x: round(120 + (col - (count - 1) / 2) * 19 + (rnd(i * 5 + 2) - 0.5) * 4),
        y: round(199 - row * 14.5 + (rnd(i + 4) - 0.5) * 3),
        angle: round((rnd(i * 3 + 1) - 0.5) * 30),
      };
    }),
);

const MAX_STARS = STAR_SLOTS.length;

// Phase de la lune, calculée depuis une nouvelle lune de référence (6 janvier 2000).
function moonName(date: Date) {
  const cycle = 29.530588;
  const phase = ((((date.getTime() - 947182440000) / 864e5) % cycle) + cycle) % cycle / cycle;
  if (phase < 0.03 || phase > 0.97) return "Nouvelle lune";
  if (phase < 0.22) return "Premier croissant";
  if (phase < 0.28) return "Premier quartier";
  if (phase < 0.47) return "Lune gibbeuse croissante";
  if (phase < 0.53) return "Pleine lune";
  if (phase < 0.72) return "Lune gibbeuse décroissante";
  if (phase < 0.78) return "Dernier quartier";
  return "Dernier croissant";
}

function since(iso: string, now: Date) {
  const day = new Date(iso);
  const start = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((start(now) - start(day)) / 864e5);
  if (days <= 1) return "Hier";
  if (days < 7) return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.round(days / 7)} semaine${Math.round(days / 7) > 1 ? "s" : ""}`;
  if (days < 365) return `Il y a ${Math.round(days / 30)} mois`;
  return `Il y a ${Math.round(days / 365)} an${Math.round(days / 365) > 1 ? "s" : ""}`;
}

// Secousse du téléphone : disponible d’office, sur autorisation (iPhone) ou absente.
type MotionSupport = "unknown" | "auto" | "permission" | "none";

function readMotionSupport(): MotionSupport {
  if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) return "none";
  const motion = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
  return typeof motion.requestPermission === "function" ? "permission" : "auto";
}

const noSubscribe = () => () => {};

type SanctuaryViewProps = {
  pepites: PepiteRow[];
  kids: Child[];
  loadFailed: boolean;
};

export default function SanctuaryView({ pepites, kids, loadFailed }: SanctuaryViewProps) {
  const period = usePeriod();
  const motionSupport = useSyncExternalStore(noSubscribe, readMotionSupport, (): MotionSupport => "unknown");
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [who, setWho] = useState("all");
  const [shaking, setShaking] = useState(false);
  const [drawn, setDrawn] = useState<PepiteRow | null>(null);
  const [emptyDraw, setEmptyDraw] = useState(false);
  const [charge, setCharge] = useState("");
  const [released, setReleased] = useState<string | null>(null);
  const lastShake = useRef(0);
  const shakeRef = useRef<(at: number) => void>(() => {});

  const now = new Date();
  const today = period ? localDayKey(now) : null;
  const kidsById = new Map(kids.map((kid) => [kid.id, kid]));

  // Le bocal contient les pépites des jours passés ; celles du jour y tombent le soir.
  const past = today ? pepites.filter((pepite) => localDayKey(new Date(pepite.created_at)) !== today) : [];
  const todayCount = today ? pepites.length - past.length : 0;
  const pool = past.filter((pepite) =>
    who === "all" ? true : who === "me" ? !pepite.child_id : pepite.child_id === who,
  );
  const stars = pool.slice(0, MAX_STARS);

  // « at » : horodatage de l’événement (clic ou mouvement), en millisecondes.
  function shake(at: number) {
    if (shaking || (lastShake.current && at - lastShake.current < 1500)) return;
    lastShake.current = at;
    setShaking(true);
    setDrawn(null);
    setEmptyDraw(false);
    window.setTimeout(() => {
      setShaking(false);
      if (pool.length === 0) {
        setEmptyDraw(true);
        return;
      }
      const choices = pool.length > 1 ? pool.filter((pepite) => pepite.id !== drawn?.id) : pool;
      setDrawn(choices[Math.floor(Math.random() * choices.length)]);
    }, 900);
  }

  // L’écouteur de mouvement appelle toujours la version à jour de shake().
  useEffect(() => {
    shakeRef.current = shake;
  });

  const listening = motionSupport === "auto" || (motionSupport === "permission" && motionAllowed);

  useEffect(() => {
    if (!listening) return;
    function onMotion(event: DeviceMotionEvent) {
      const a = event.acceleration;
      if (!a || a.x === null || a.y === null || a.z === null) return;
      if (Math.hypot(a.x, a.y, a.z) > 18) shakeRef.current(event.timeStamp);
    }
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [listening]);

  async function allowMotion() {
    const motion = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      setMotionAllowed((await motion.requestPermission?.()) === "granted");
    } catch {
      setMotionAllowed(false);
    }
  }

  const drawnChild = drawn?.child_id ? kidsById.get(drawn.child_id) : null;

  return (
    <>
      <header>
        <p className="label-caps text-gold-ink">✦ {PERIOD_TEXT[period ?? "n"].caps}</p>
        <h1 className="font-display text-[32px] leading-tight font-semibold">Le Sanctuaire</h1>
        <p className="mt-2 rounded-3xl border border-outline-soft bg-surface-container px-4 py-3 font-quote text-lg italic">
          Dépose les charges du jour, et reprends un peu de lumière : chaque soir, tes pépites tombent dans le bocal.
        </p>
      </header>

      {loadFailed && (
        <p role="alert" className="rounded-3xl bg-peach p-4 text-peach-ink">
          Ton bocal n’a pas pu être chargé. Recharge la page dans un instant.
        </p>
      )}

      {kids.length > 0 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Pépites à faire remonter">
          {[
            { id: "all", label: "✨ Toutes", color: null as string | null },
            { id: "me", label: "Moi", color: null },
            ...kids.map((kid) => ({ id: kid.id, label: kid.name, color: kid.color })),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={who === item.id}
              onClick={() => {
                setWho(item.id);
                setDrawn(null);
                setEmptyDraw(false);
              }}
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

      <section
        aria-labelledby="bocal"
        className="relative overflow-hidden rounded-[30px] border border-outline-soft p-4 text-[var(--jar-ink)] shadow-[var(--jar-shadow)] [background:var(--jar-card)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="bocal" className="label-caps text-[var(--jar-label)]">
            Le bocal à pépites
          </h2>
          {period && (
            <span className="rounded-full bg-[var(--jar-pill)] px-3 py-1 text-xs font-bold">{moonName(now)}</span>
          )}
        </div>

        <svg
          viewBox="0 0 240 226"
          role="img"
          aria-label={`Un bocal avec ${pool.length} pépite${pool.length > 1 ? "s" : ""}`}
          className={`mx-auto mt-2 block w-full max-w-[280px] ${shaking ? "animate-jar-shake" : ""}`}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={`ciel-${i}`}
              className="animate-twinkle"
              style={{ animationDelay: `${(rnd(i + 30) * 3).toFixed(1)}s` }}
              cx={round(rnd(i * 7 + 3) * 240)}
              cy={round(rnd(i * 7 + 5) * 226)}
              r="1"
              fill="var(--jar-dot)"
              opacity=".7"
            />
          ))}
          <path
            d="M94 42L94 54Q94 62 84 68L64 80Q50 88 50 104L50 196Q50 212 66 212L174 212Q190 212 190 196L190 104Q190 88 176 80L156 68Q146 62 146 54L146 42Z"
            fill="var(--jar-glass)"
            stroke="var(--jar-stroke)"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M62 108L62 192" stroke="var(--jar-shine)" strokeWidth="5" strokeLinecap="round" />
          {stars.map((pepite, i) => {
            const slot = STAR_SLOTS[i];
            const child = pepite.child_id ? kidsById.get(pepite.child_id) : null;
            const color = child?.color ?? STAR_COLORS[i % STAR_COLORS.length];
            return (
              <polygon
                key={pepite.id}
                points={STAR_POINTS}
                fill={color}
                transform={`translate(${slot.x} ${slot.y}) rotate(${slot.angle})`}
              />
            );
          })}
          <rect x="86" y="22" width="68" height="22" rx="4" fill="#9A7652" stroke="#6E5236" strokeWidth="2" />
          <path d="M96 30H144M96 36H144" stroke="#6E5236" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <p className="mt-2 text-center font-bold">
          {pool.length} pépite{pool.length > 1 ? "s" : ""} dans le bocal
        </p>
        {todayCount > 0 && (
          <p className="text-center text-sm text-[var(--jar-muted)]">
            Les {todayCount} pépite{todayCount > 1 ? "s" : ""} d’aujourd’hui y tomberont ce soir ✦
          </p>
        )}

        <button
          type="button"
          onClick={(event) => shake(event.timeStamp)}
          disabled={shaking}
          aria-busy={shaking}
          className="bg-cta mt-4 w-full rounded-full px-5 py-4 font-display text-lg font-semibold text-cta-ink disabled:opacity-70"
        >
          {shaking ? "Le bocal tinte…" : "Secouer le bocal ✦"}
        </button>
        {motionSupport === "permission" && !motionAllowed && (
          <button type="button" onClick={allowMotion} className="mt-2 w-full text-center text-sm font-bold text-[var(--jar-label)]">
            Secouer le téléphone pour le faire tinter
          </button>
        )}
        {listening && (
          <p className="mt-2 text-center text-xs text-[var(--jar-muted)]">Tu peux aussi secouer ton téléphone.</p>
        )}
      </section>

      <div aria-live="polite">
        {drawn && period && (
          <article className="animate-rise-in rounded-[28px] border border-outline-soft bg-card p-4 shadow-soft">
            <p className="label-caps text-gold-ink">
              {since(drawn.created_at, now)} • {drawn.format}
              {drawnChild ? ` • Pour ${drawnChild.name}` : ""}
            </p>
            <p className="mt-2 font-quote text-2xl leading-snug italic">« {drawn.content} »</p>
          </article>
        )}
        {emptyDraw && (
          <p className="rounded-[28px] border border-outline-soft bg-surface-container p-4 font-quote text-lg italic">
            Le bocal est encore vide. Chaque soir, les pépites du jour y tombent : reviens demain le secouer.
          </p>
        )}
      </div>

      <section aria-labelledby="deposer" className="flex flex-col gap-3 rounded-[28px] border border-outline-soft bg-surface-container p-4">
        <h2 id="deposer" className="text-lg font-bold">
          Déposer une charge
        </h2>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!charge.trim()) return;
            setReleased(charge.trim());
            setCharge("");
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">
              Un souci, une pensée lourde à laisser ici. Rien n’est enregistré : elle s’envole.
            </span>
            <textarea
              value={charge}
              onChange={(event) => setCharge(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Ce que je dépose ce soir…"
              className="rounded-3xl border-2 border-outline-soft bg-card p-4 text-lg"
            />
          </label>
          <button type="submit" className="rounded-full border-2 border-outline-soft bg-card px-5 py-3 font-bold">
            La laisser partir ✦
          </button>
        </form>
        <div aria-live="polite" className="relative min-h-6 text-center">
          {released && (
            <>
              <span key={released} aria-hidden="true" className="animate-float-away absolute inset-x-0 -top-6 text-2xl">
                ✦
              </span>
              <p className="font-quote text-lg italic">Pensée envolée. Elle se repose parmi les étoiles.</p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
