import Link from "next/link";
import type { CheckinChange } from "@/app/(app)/checkin-actions";
import { HARD_DAY_MESSAGES, MOOD_QUESTION, MOODS, SLEEP_OPTIONS, moodSlotOf, type Checkin } from "@/lib/checkin";
import type { Period } from "@/lib/period";
import Icon from "./Icon";
import MoodFace from "./MoodFace";

type CheckinCardProps = {
  checkin: Checkin;
  period: Period;
  // Vrai juste après avoir répondu « Courte » : on propose alors la journée douce.
  justAnsweredShortNight: boolean;
  onChange: (change: CheckinChange) => void;
};

// « Comment ça va ? » : la nuit, puis l’humeur du moment. Disparaît une fois répondu.
export function CheckinCard({ checkin, period, justAnsweredShortNight, onChange }: CheckinCardProps) {
  const slot = moodSlotOf(period);
  const mood = slot === "morning" ? checkin.moodMorning : checkin.moodEvening;
  const askSleep = checkin.sleep === null;
  const askMood = mood === null;
  const suggestHardDay = justAnsweredShortNight && !checkin.hardDay;

  if (!askSleep && !askMood && !suggestHardDay) return null;

  return (
    <section aria-labelledby="checkin" className="flex flex-col gap-3 rounded-[28px] border border-outline-soft bg-card p-4 shadow-soft">
      <h2 id="checkin" className="text-lg font-bold">
        Comment ça va ?
      </h2>

      {askSleep && (
        <fieldset>
          <legend className="text-sm text-ink-muted">Ta nuit ?</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {SLEEP_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ field: "sleep", value: option.value as 1 | 2 | 3 })}
                className="rounded-2xl border-2 border-outline-soft bg-surface-container py-2.5 font-bold"
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {askMood && (
        <fieldset>
          <legend className="text-sm text-ink-muted">{MOOD_QUESTION[period]}</legend>
          <div className="mt-1.5 grid grid-cols-5 gap-2">
            {MOODS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={option.label}
                title={option.label}
                onClick={() =>
                  onChange({
                    field: slot === "morning" ? "mood_morning" : "mood_evening",
                    value: option.value as 1 | 2 | 3 | 4 | 5,
                  })
                }
                className="flex flex-col items-center gap-1 rounded-2xl border-2 border-outline-soft bg-surface-container px-1 py-2 text-ink transition-colors hover:border-[#CFE3F5] hover:bg-sky"
              >
                <MoodFace value={option.value} size={34} />
                <span aria-hidden="true" className="text-[11px] leading-none font-bold text-ink-muted">
                  {option.label}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {suggestHardDay && (
        <div className="flex flex-col gap-2 rounded-2xl bg-sky p-3 text-sky-ink">
          <p className="font-quote text-lg italic">Nuit courte ? Le mode journée dure est là si besoin.</p>
          <button
            type="button"
            onClick={() => onChange({ field: "hard_day", value: true })}
            className="w-fit rounded-full border border-[#CFE3F5] bg-card px-4 py-2 text-sm font-bold text-ink"
          >
            Passer en journée douce
          </button>
        </div>
      )}
    </section>
  );
}

type HardDayCardProps = {
  messageIndex: number;
  onEnd: () => void;
};

// Mode « journée dure » : une seule petite chose suffit.
export function HardDayCard({ messageIndex, onEnd }: HardDayCardProps) {
  return (
    <section
      aria-labelledby="journee-dure"
      className="flex flex-col gap-3 rounded-[28px] border border-[#CFE3F5] bg-sky p-4 text-sky-ink"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-card text-sky-ink">
          <Icon name="cloud" size={22} />
        </span>
        <h2 id="journee-dure" className="text-lg leading-tight font-bold text-ink">
          Journée dure, nuit courte
        </h2>
      </div>
      <p className="font-quote text-xl leading-snug text-ink italic">
        « {HARD_DAY_MESSAGES[messageIndex % HARD_DAY_MESSAGES.length]} »
      </p>
      <p className="text-ink">Pas de pression. Une seule petite chose suffit aujourd’hui, et ça compte quand même.</p>
      <div className="flex flex-col gap-2">
        <Link
          href="/respiration?rythme=46&duree=1"
          className="bg-cta flex items-center justify-center gap-2 rounded-full px-5 py-3 font-bold text-cta-ink"
        >
          <Icon name="wind" size={18} />
          Respirer une minute
        </Link>
        <Link
          href="/pepites/nouvelle"
          className="rounded-full border border-[#CFE3F5] bg-card px-5 py-3 text-center font-bold text-ink"
        >
          Noter ce qui a été supportable
        </Link>
        <button type="button" onClick={onEnd} className="rounded-full px-5 py-2 text-center text-sm font-bold text-ink">
          Ça va mieux
        </button>
      </div>
      <p className="text-xs text-ink-muted">
        Si la lourdeur dure depuis des semaines, parles-en à ton médecin ou à une sage-femme.
      </p>
    </section>
  );
}
