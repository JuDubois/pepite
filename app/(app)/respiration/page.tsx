import Breathing from "@/components/Breathing";
import { isDuration, isRhythmId } from "@/lib/breathing";

export default async function Respiration({
  searchParams,
}: {
  searchParams: Promise<{ rythme?: string | string[]; duree?: string | string[] }>;
}) {
  const { rythme, duree } = await searchParams;
  const duration = Number(duree);

  return (
    <Breathing
      initialRhythm={isRhythmId(rythme) ? rythme : null}
      initialDuration={isDuration(duration) ? duration : null}
    />
  );
}
