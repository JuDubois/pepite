"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { asset } from "@/lib/base-path";
import Icon from "./Icon";

// Barre commune à tous les écrans : logo et nom (vers l’accueil), avatar (vers le profil).
export default function AppBar() {
  const onProfile = usePathname().startsWith("/profil");

  return (
    <header className="flex items-center gap-3">
      <Link href="/" aria-label="Pépite, accueil" className="flex flex-1 items-center gap-3">
        <Image
          src={asset("/logo-pepite.png")}
          alt=""
          width={48}
          height={48}
          // Petit fichier déjà à la bonne taille : servi tel quel, sans le cache de l’optimiseur.
          unoptimized
          className="size-12 flex-none rounded-full shadow-[0_6px_16px_rgba(37,37,72,0.25)]"
        />
        <span className="font-display text-2xl font-semibold">
          Pépite
        </span>
      </Link>
      <Link
        href="/profil"
        aria-label="Profil"
        aria-current={onProfile ? "page" : undefined}
        className={`grid size-10 flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#59527F,#8F85BF)] text-white ${
          onProfile ? "ring-3 ring-[#CFE3F5] ring-offset-2 ring-offset-surface" : ""
        }`}
      >
        <Icon name="user" size={18} />
      </Link>
    </header>
  );
}
