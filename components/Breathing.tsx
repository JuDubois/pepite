"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { recordBreathing } from "@/app/(app)/respiration/actions";
import {
  DURATIONS,
  RHYTHM_IDS,
  RHYTHMS,
  SUGGESTED_DURATION,
  SUGGESTED_RHYTHM,
  isRhythmId,
  type Duration,
  type RhythmId,
} from "@/lib/breathing";
import type { Period } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import Icon from "./Icon";

const PHASE_LABELS = ["Inspire", "Retiens", "Expire"] as const;
const PHASE_COLORS = ["var(--gold)", "#C4B5FD", "#5EEAD4"] as const;
const RING_LENGTH = 2 * Math.PI * 118;

// Le rythme choisi est retenu sur l’appareil pour chaque moment de la journée.
function storedRhythm(period: Period): RhythmId | null {
  try {
    const value = window.localStorage.getItem(`pepite:rythme:${period}`);
    return isRhythmId(value) ? value : null;
  } catch {
    return null;
  }
}

function storeRhythm(period: Period, rhythm: RhythmId) {
  try {
    window.localStorage.setItem(`pepite:rythme:${period}`, rhythm);
  } catch {
    // Stockage indisponible (navigation privée) : le choix vaut pour cette séance.
  }
}

type BreathingProps = {
  initialRhythm: RhythmId | null;
  initialDuration: Duration | null;
};

type Step = "setup" | "running" | "done";

export default function Breathing({ initialRhythm, initialDuration }: BreathingProps) {
  const period = usePeriod();
  const [step, setStep] = useState<Step>("setup");
  const [chosenRhythm, setChosenRhythm] = useState<RhythmId | null>(initialRhythm);
  const [chosenDuration, setChosenDuration] = useState<Duration | null>(initialDuration);
  const [phase, setPhase] = useState(0);
  const [saved, setSaved] = useState<boolean | null>(null);

  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const countRef = useRef<HTMLElement>(null);
  const timeRef = useRef<HTMLParagraphElement>(null);

  const rhythm: RhythmId =
    chosenRhythm ?? (period ? (storedRhythm(period) ?? SUGGESTED_RHYTHM[period]) : "46");
  const duration: Duration = chosenDuration ?? (period ? SUGGESTED_DURATION[period] : 1);
  const phases = RHYTHMS[rhythm].phases;

  useEffect(() => {
    if (step !== "running") return;

    const cycle = (phases[0] + phases[1] + phases[2]) * 1000;
    const total = duration * 60_000;
    const start = performance.now();
    let frame = 0;
    let lastPhase = -1;

    function tick(now: number) {
      const elapsed = now - start;

      if (elapsed >= total) {
        setStep("done");
        recordBreathing(duration, rhythm)
          .then((result) => setSaved(result.ok))
          .catch(() => setSaved(false));
        return;
      }

      const inCycle = elapsed % cycle;
      const inhaleEnd = phases[0] * 1000;
      const holdEnd = inhaleEnd + phases[1] * 1000;
      let current: number;
      let phaseElapsed: number;
      let phaseLength: number;
      let scale: number;

      if (inCycle < inhaleEnd) {
        current = 0;
        phaseElapsed = inCycle;
        phaseLength = inhaleEnd;
        scale = 0.55 + 0.45 * (inCycle / inhaleEnd);
      } else if (inCycle < holdEnd) {
        current = 1;
        phaseElapsed = inCycle - inhaleEnd;
        phaseLength = holdEnd - inhaleEnd;
        scale = 1;
      } else {
        current = 2;
        phaseElapsed = inCycle - holdEnd;
        phaseLength = phases[2] * 1000;
        scale = 1 - 0.45 * (phaseElapsed / phaseLength);
      }

      if (orbRef.current) {
        orbRef.current.style.transform = `scale(${scale.toFixed(3)})`;
        orbRef.current.style.background = PHASE_COLORS[current];
      }
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = ((1 - phaseElapsed / phaseLength) * RING_LENGTH).toFixed(1);
        ringRef.current.style.stroke = PHASE_COLORS[current];
      }
      if (countRef.current) {
        countRef.current.textContent = String(Math.ceil((phaseLength - phaseElapsed) / 1000));
      }
      if (timeRef.current) {
        const left = Math.ceil((total - elapsed) / 1000);
        timeRef.current.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      }
      if (current !== lastPhase) {
        lastPhase = current;
        setPhase(current);
        try {
          navigator.vibrate?.(30);
        } catch {
          // Vibration non disponible.
        }
      }

      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step, duration, rhythm, phases]);

  if (step === "running") {
    return (
      <>
        <button
          type="button"
          onClick={() => setStep("setup")}
          className="flex w-fit items-center gap-1 font-bold text-ink-muted"
        >
          <Icon name="left" size={18} />
          Arrêter
        </button>
        <div className="grid h-72 place-items-center [&>*]:[grid-area:1/1]">
          <svg width="270" height="270" viewBox="0 0 270 270" aria-hidden="true">
            <circle cx="135" cy="135" r="118" fill="none" stroke="var(--outline-soft)" strokeWidth="6" />
            <circle
              ref={ringRef}
              cx="135"
              cy="135"
              r="118"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH.toFixed(1)}
              strokeDashoffset={RING_LENGTH.toFixed(1)}
              transform="rotate(-90 135 135)"
              stroke="var(--gold)"
            />
          </svg>
          <div
            ref={orbRef}
            style={{ transform: "scale(0.55)" }}
            className="grid size-56 place-content-center rounded-full bg-gold text-center text-[#2A1F00] shadow-[0_0_40px_var(--gold)] will-change-transform"
          >
            <span aria-live="polite" className="font-display text-xl font-semibold">
              {PHASE_LABELS[phase]}
            </span>
            <b ref={countRef} aria-hidden="true" className="font-display text-5xl leading-none font-semibold">
              {phases[0]}
            </b>
          </div>
        </div>
        <p ref={timeRef} aria-hidden="true" className="text-center font-display text-[32px] leading-tight font-semibold">
          {duration}:00
        </p>
        <p className="text-center text-ink-muted">Rythme {RHYTHMS[rhythm].label}</p>
      </>
    );
  }

  if (step === "done") {
    return (
      <section className="flex flex-col gap-4 pt-8 text-center">
        <p className="text-5xl" aria-hidden="true">
          ✨
        </p>
        <h1 className="font-display text-[32px] leading-tight font-semibold">Séance terminée</h1>
        <p role="status" className="text-ink-muted">
          {saved === false
            ? "Bravo pour cette pause. Elle n’a pas pu être enregistrée, mais elle compte quand même."
            : "Une étoile s’allume pour toi. Les Lumignons applaudissent."}
        </p>
        <Link href="/pepites/nouvelle" className="rounded-full bg-cta px-5 py-4 font-display text-lg font-semibold text-cta-ink">
          Noter une pépite
        </Link>
        <Link href="/" className="rounded-full border-2 border-outline-soft px-5 py-3 font-bold">
          Retour à l’accueil
        </Link>
      </section>
    );
  }

  return (
    <>
      <header>
        <p className="label-caps text-gold-ink">Respiration</p>
        <h1 className="font-display text-[32px] leading-tight font-semibold">Cohérence cardiaque</h1>
        <p className="mt-1 text-ink-muted">
          Choisis le rythme qui te convient aujourd’hui. Trop dur ? Prends plus doux : l’app retient ton choix pour ce
          moment de la journée.
        </p>
      </header>

      <fieldset className="rounded-[28px] bg-surface-container p-4">
        <legend className="sr-only">Durée</legend>
        <p className="mb-2 font-bold" aria-hidden="true">
          Durée
        </p>
        <div className="flex gap-2">
          {DURATIONS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={duration === value}
              onClick={() => setChosenDuration(value)}
              className={`flex-1 rounded-2xl border-2 py-2.5 font-bold ${
                duration === value ? "border-[#CFE3F5] bg-sky text-sky-ink" : "border-outline-soft"
              }`}
            >
              {value} min
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-[28px] bg-surface-container p-4">
        <legend className="sr-only">Rythme, en secondes</legend>
        <p className="mb-2 font-bold" aria-hidden="true">
          Rythme, en secondes
        </p>
        <div className="grid grid-cols-2 gap-2">
          {RHYTHM_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={rhythm === id}
              onClick={() => {
                setChosenRhythm(id);
                if (period) storeRhythm(period, id);
              }}
              className={`rounded-2xl border-2 px-2 py-2.5 font-bold ${
                rhythm === id ? "border-[#CFE3F5] bg-sky text-sky-ink" : "border-outline-soft"
              }`}
            >
              {RHYTHMS[id].label}
              <small className="block font-normal">
                {RHYTHMS[id].hint}
                {period && SUGGESTED_RHYTHM[period] === id ? " · suggéré" : ""}
              </small>
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => {
          setPhase(0);
          setSaved(null);
          setStep("running");
        }}
        className="flex items-center justify-center gap-2 rounded-full bg-cta px-5 py-4 font-display text-lg font-semibold text-cta-ink"
      >
        <Icon name="play" size={18} />
        Commencer
      </button>
    </>
  );
}
