"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createPepite } from "@/lib/data";
import { HARD_DAY_FORMATS } from "@/lib/checkin";
import { CHILD_FORMATS, type Child } from "@/lib/children";
import { formatsFor, localDayKey } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";
import PageHeader from "./PageHeader";


type NewPepiteFormProps = {
  kids: Child[];
  initialChildId: string | null;
  // Jours (AAAA-MM-JJ) passés en mode « journée dure ».
  hardDays: string[];
};

export default function NewPepiteForm({ kids, initialChildId, hardDays }: NewPepiteFormProps) {
  const period = usePeriod();
  const router = useRouter();
  const [state, setState] = useState<{ error: string | null }>({ error: null });
  const [pending, setPending] = useState(false);
  const [formatIndex, setFormatIndex] = useState(0);
  const [content, setContent] = useState("");
  const [childId, setChildId] = useState<string | null>(initialChildId);

  const child = kids.find((kid) => kid.id === childId) ?? null;
  const hardToday = period !== null && hardDays.includes(localDayKey(new Date()));
  const formats = child
    ? CHILD_FORMATS.map((item) => ({ name: item.name, prompt: item.prompt.replace("{k}", child.name) }))
    : hardToday
      ? HARD_DAY_FORMATS
      : formatsFor(period ?? "j");
  const format = formats[formatIndex % formats.length];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const result = await createPepite({ content, format: format.name, childId: child?.id ?? null });
    if (result.ok) {
      router.push("/pepites/?ajoutee=1");
      return;
    }
    setState({ error: result.error });
    setPending(false);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <PageHeader title={format.name} />

      {kids.length > 0 ? (
        <fieldset>
          <legend className="text-sm text-ink-muted">Pour qui ?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {[null, ...kids].map((kid) => {
              const selected = (kid?.id ?? null) === childId;
              return (
                <button
                  key={kid?.id ?? "moi"}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setChildId(kid?.id ?? null);
                    setFormatIndex(0);
                  }}
                  className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 font-bold ${
                    selected ? "border-[#CFE3F5] bg-sky text-sky-ink" : "border-outline-soft bg-card"
                  }`}
                >
                  {kid && <span aria-hidden="true" className="size-3 rounded-full" style={{ background: kid.color }} />}
                  {kid?.name ?? "Moi"}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <Link href="/profil" className="w-fit text-sm font-bold text-teal-ink">
          + Ajouter mes enfants pour noter leurs pépites
        </Link>
      )}


      <label className="flex flex-col gap-2">
        <span className="font-quote text-[22px] leading-snug italic">{format.prompt}</span>
        <textarea
          name="content"
          rows={5}
          maxLength={1000}
          required
          value={content}
          onChange={(event) => setContent(event.target.value)}
          aria-describedby={state.error ? "pepite-error" : undefined}
          aria-invalid={state.error ? true : undefined}
          className="rounded-3xl border-2 border-outline-soft bg-card p-4 text-lg"
        />
      </label>

      <p id="pepite-error" role="alert" className="min-h-6 font-bold text-danger">
        {state.error}
      </p>

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="rounded-full bg-cta px-5 py-4 font-display text-lg font-semibold text-cta-ink disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Ajouter la pépite"}
      </button>

      {formats.length > 1 && (
        <button
          type="button"
          onClick={() => setFormatIndex((index) => index + 1)}
          className="rounded-full border-2 border-outline-soft px-5 py-3 font-bold"
        >
          Autre idée
        </button>
      )}
    </form>
  );
}
