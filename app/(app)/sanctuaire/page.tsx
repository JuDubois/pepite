"use client";

import Loading from "@/components/Loading";
import SanctuaryView from "@/components/SanctuaryView";
import { loadPepites } from "@/lib/data";
import { useQuery } from "@/lib/use-query";

export default function SanctuairePage() {
  const { data } = useQuery(() => loadPepites(1000), "sanctuaire");

  if (!data) return <Loading />;

  return <SanctuaryView pepites={data.pepites} kids={data.kids} loadFailed={data.loadFailed} />;
}
