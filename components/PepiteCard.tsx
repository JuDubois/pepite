import type { ReactNode } from "react";
import Icon from "./Icon";

export type PepiteRow = {
  id: string;
  content: string;
  format: string;
  created_at: string;
};

const TONES = [
  "bg-sky text-sky-ink",
  "bg-peach text-peach-ink",
  "bg-surface-high text-ink",
] as const;

export function timeLabel(iso: string) {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, "0")}H${String(date.getMinutes()).padStart(2, "0")}`;
}

type PepiteCardProps = {
  pepite: PepiteRow;
  index: number;
  action?: ReactNode;
};

// Carte pastel des maquettes Stitch : heure et format en petites
// capitales, puis le texte de la pépite.
export default function PepiteCard({ pepite, index, action }: PepiteCardProps) {
  return (
    <li className={`flex gap-3 rounded-3xl p-3.5 ${TONES[index % TONES.length]}`}>
      <span className="grid size-10 flex-none place-items-center rounded-2xl bg-card/80 text-ink">
        <Icon name={index % 3 === 1 ? "smile" : index % 3 === 2 ? "heart" : "coffee"} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[11px] font-bold tracking-wide uppercase opacity-80">
          {timeLabel(pepite.created_at)} • {pepite.format}
        </p>
        <p className="mt-0.5 break-words">{pepite.content}</p>
      </div>
      {action}
    </li>
  );
}
