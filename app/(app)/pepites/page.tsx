"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PepitesView from "@/components/PepitesView";
import { deletePepite, loadPepites } from "@/lib/data";
import { useQuery } from "@/lib/use-query";

function Pepites() {
  const justAdded = useSearchParams().get("ajoutee") === "1";
  const { data, reload } = useQuery(() => loadPepites(200), "pepites");

  if (!data) return <Loading />;

  return (
    <PepitesView
      pepites={data.pepites}
      kids={data.kids}
      justAdded={justAdded}
      errorMessage={data.loadFailed ? "Tes pépites n’ont pas pu être chargées. Recharge la page dans un instant." : null}
      onDelete={async (id) => {
        const result = await deletePepite(id);
        if (result.ok) {
          reload();
          return null;
        }
        return result.error;
      }}
    />
  );
}

export default function PepitesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Pepites />
    </Suspense>
  );
}
