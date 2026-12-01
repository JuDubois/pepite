"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import HomeView from "@/components/HomeView";
import Loading from "@/components/Loading";
import { loadHome } from "@/lib/data";
import { useQuery } from "@/lib/use-query";

function Home() {
  const welcome = useSearchParams().get("inscription") === "1";
  const { data } = useQuery(loadHome, "home");

  if (!data) return <Loading />;

  return <HomeView welcome={welcome} {...data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
}
