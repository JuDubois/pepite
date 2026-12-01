"use client";

import { useEffect, useSyncExternalStore } from "react";
import { periodOf, type Period } from "./period";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function getSnapshot(): Period {
  return periodOf(new Date());
}

function getServerSnapshot(): Period | null {
  return null;
}

// Moment de la journée selon l’horloge de l’appareil. Vaut null pendant le
// rendu serveur, qui ne connaît pas le fuseau de la personne.
export function usePeriod(): Period | null {
  const period = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (period) document.documentElement.dataset.period = period;
  }, [period]);

  return period;
}
