"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import NewPepiteForm from "@/components/NewPepiteForm";
import { loadJournal } from "@/lib/data";
import { useQuery } from "@/lib/use-query";

function NouvellePepite() {
  const pour = useSearchParams().get("pour");
  const { data } = useQuery(loadJournal, "journal");

  if (!data) return <Loading />;

  const initialChildId = data.kids.some((child) => child.id === pour) ? pour : null;
  return <NewPepiteForm kids={data.kids} initialChildId={initialChildId} hardDays={data.hardDays} />;
}

export default function NouvellePepitePage() {
  return (
    <>
      <Link href="/" className="flex w-fit items-center gap-1 font-bold text-ink-muted">
        <Icon name="left" size={18} />
        Accueil
      </Link>
      <Suspense fallback={<Loading />}>
        <NouvellePepite />
      </Suspense>
    </>
  );
}
