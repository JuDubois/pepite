import Image from "next/image";
import type { ReactNode } from "react";
import { asset } from "@/lib/base-path";

// Cadre des pages de connexion et d’inscription : logo, titre, phrase douce.
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-10">
      <div className="flex items-center gap-3">
        <Image src={asset("/logo-pepite.png")} alt="" width={48} height={48} unoptimized className="size-12 rounded-full" />
        <span className="font-display text-2xl font-semibold">Pépite</span>
      </div>
      <header>
        <h1 className="font-display text-[32px] leading-tight font-semibold">{title}</h1>
        <p className="mt-1 font-quote text-xl text-ink-muted italic">{subtitle}</p>
      </header>
      {children}
    </main>
  );
}

export const inputClass = "w-full rounded-2xl border-2 border-outline-soft bg-card px-4 py-3 text-lg";
