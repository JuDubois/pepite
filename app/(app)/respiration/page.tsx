"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Breathing from "@/components/Breathing";
import Loading from "@/components/Loading";
import { isDuration, isRhythmId } from "@/lib/breathing";

function Respiration() {
  const params = useSearchParams();
  const rythme = params.get("rythme");
  const duration = Number(params.get("duree"));

  return (
    <Breathing
      initialRhythm={isRhythmId(rythme) ? rythme : null}
      initialDuration={isDuration(duration) ? duration : null}
    />
  );
}

export default function RespirationPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Respiration />
    </Suspense>
  );
}
