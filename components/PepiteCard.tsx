import type { ReactNode } from "react";
import type { Child } from "@/lib/children";
import Icon, { type IconName } from "./Icon";

export type PepiteRow = {
  id: string;
  content: string;
  format: string;
  created_at: string;
  child_id: string | null;
};

// Variantes des cartes de la maquette : icône bordée, couleur de l’heure et badge.
const TONES: { icon: IconName; iconClass: string; timeClass: string; badge: string; badgeClass: string }[] = [
  {
    icon: "coffee",
    iconClass: "border-[#BFEBDD] bg-[#EEFAF5] text-[#2F7A6A]",
    timeClass: "text-teal-ink",
    badge: "Or pur",
    badgeClass: "border-[#F5E1A4] bg-[#FFF6DA] text-[#8A5A00]",
  },
  {
    icon: "smile",
    iconClass: "border-[#F7E2A8] bg-[#FFF8E3] text-[#C77A1A]",
    timeClass: "text-peach-ink",
    badge: "Éclat",
    badgeClass: "border-[#E4DAFA] bg-[#F5F0FF] text-[#7A4FD0]",
  },
  {
    icon: "moon",
    iconClass: "border-[#E4DAFA] bg-[#F7F3FF] text-[#7A4FD0]",
    timeClass: "text-accent",
    badge: "Havre",
    badgeClass: "border-[#BFEBDD] bg-[#EEFAF5] text-[#2F7A6A]",
  },
];

export function timeLabel(iso: string) {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, "0")}H${String(date.getMinutes()).padStart(2, "0")}`;
}

type PepiteCardProps = {
  pepite: PepiteRow;
  index: number;
  // Enfant à qui la pépite est dédiée, s’il y en a un.
  child?: Child | null;
  action?: ReactNode;
};

export default function PepiteCard({ pepite, index, child, action }: PepiteCardProps) {
  const tone = TONES[index % TONES.length];

  return (
    <li className="flex gap-3.5 rounded-[26px] border border-outline-soft bg-card p-4 shadow-soft">
      {child ? (
        <span
          className="grid size-12 flex-none place-items-center rounded-2xl border border-outline-soft text-[#3A2A40]"
          style={{ background: child.color }}
        >
          <Icon name="heart" size={22} />
        </span>
      ) : (
        <span className={`grid size-12 flex-none place-items-center rounded-2xl border ${tone.iconClass}`}>
          <Icon name={tone.icon} size={22} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={`label-caps tracking-[0.04em] ${tone.timeClass}`}>
            {timeLabel(pepite.created_at).replace("H", ":")} • {pepite.format}
          </p>
          {child ? (
            <span className="flex flex-none items-center gap-1 rounded-full border border-outline-soft bg-card px-2 py-0.5 text-[11px] font-bold">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: child.color }} />
              Pour {child.name}
            </span>
          ) : (
            <span className={`flex-none rounded-full border px-2 py-0.5 text-[11px] font-bold ${tone.badgeClass}`}>
              ✦ {tone.badge}
            </span>
          )}
        </div>
        <p className="mt-1 font-quote text-[19px] leading-snug font-bold break-words">{pepite.content}</p>
      </div>
      {action}
    </li>
  );
}
