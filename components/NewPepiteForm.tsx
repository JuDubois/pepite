"use client";

import { useActionState, useState } from "react";
import { createPepite, type CreatePepiteState } from "@/app/(app)/pepites/actions";
import { formatsFor } from "@/lib/period";
import { usePeriod } from "@/lib/use-period";

const initialState: CreatePepiteState = { error: null };

export default function NewPepiteForm() {
  const period = usePeriod();
  const [state, formAction, pending] = useActionState(createPepite, initialState);
  const [formatIndex, setFormatIndex] = useState(0);
  const [content, setContent] = useState("");

  const formats = formatsFor(period ?? "j");
  const format = formats[formatIndex % formats.length];

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <p className="label-caps text-gold-ink">
          Nouvelle pépite
        </p>
        <h1 className="font-display text-[32px] leading-tight font-semibold">{format.name}</h1>
      </div>

      <input type="hidden" name="format" value={format.name} />

      <label className="flex flex-col gap-2">
        <span className="font-quote italic text-[22px] leading-snug">{format.prompt}</span>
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
