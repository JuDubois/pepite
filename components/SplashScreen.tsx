"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { asset } from "@/lib/base-path";
import { SPLASH_KEY } from "@/lib/splash";

// Écran d’ouverture plein écran avec le logo aquarelle, une fois par session.
// Un script du layout masque l’écran avant l’affichage s’il a déjà été vu.
export default function SplashScreen() {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.splash === "seen") return;

    try {
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // Stockage indisponible : l’écran s’affichera simplement à chaque ouverture.
    }

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = window.setTimeout(() => setLeaving(true), calm ? 700 : 1500);
    const hide = window.setTimeout(() => {
      root.dataset.splash = "seen";
    }, calm ? 900 : 2100);

    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`splash fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#191934] px-8 text-center transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <Image
        src={asset("/logo-aquarelle.png")}
        alt=""
        width={260}
        height={260}
        preload
        className="splash-logo size-56 rounded-full shadow-[0_0_80px_rgba(201,195,255,0.25)]"
      />
      <div>
        <p className="font-display text-4xl font-semibold text-[#F4EFFF]">Pépite</p>
        <p className="mt-2 font-quote text-xl text-[#C9C3FF] italic">Une pépite par jour, et le ciel s’allume.</p>
      </div>
    </div>
  );
}
