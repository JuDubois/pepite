import Link from "next/link";
import { timeLabel, type PepiteRow } from "./PepiteCard";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Couleurs des étoiles de la maquette : turquoise au départ, or au milieu,
// lavande pour la dernière étincelle de la journée.
function starColor(index: number, count: number) {
  if (index === 0) return "#7AF0D0";
  if (index === count - 1 && count > 1) return "#C9B8FF";
  return "#FFD76A";
}

type DayConstellationProps = {
  // Pépites du jour, de la plus ancienne à la plus récente.
  pepites: PepiteRow[];
};

export default function DayConstellation({ pepites }: DayConstellationProps) {
  const shown = pepites.slice(-7);
  const count = shown.length;

  // Les étoiles suivent une vague douce de gauche à droite.
  const points = shown.map((_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return {
      x: 34 + t * 232,
      y: 92 - Math.sin(t * Math.PI * 1.15 + 0.3) * 34 + (rnd(i + 7) - 0.5) * 10,
    };
  });

  const path = points
    .map((point, i) => {
      if (i === 0) return `M${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      const previous = points[i - 1];
      const midX = (previous.x + point.x) / 2;
      return `C${midX.toFixed(1)} ${previous.y.toFixed(1)} ${midX.toFixed(1)} ${point.y.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <section
      aria-labelledby="constellation-du-jour"
      className="bg-vault relative overflow-hidden rounded-[30px] p-4 text-[#EDE9FF] shadow-[0_18px_40px_rgba(40,30,110,0.3)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="constellation-du-jour"
          className="label-caps flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[#BFF5E6]"
        >
          <span className="size-1.5 rounded-full bg-[#7AF0D0]" aria-hidden="true" />
          Constellation en cours
        </h2>
        <p className="font-quote italic text-sm text-[#D8D3FF]">
          {count} étoile{count > 1 ? "s" : ""} reliée{count > 1 ? "s" : ""} ✦
        </p>
      </div>

      <svg
        viewBox="0 0 300 160"
        width="100%"
        role="img"
        aria-label={
          count
            ? `Constellation du jour : ${count} pépite${count > 1 ? "s" : ""} reliée${count > 1 ? "s" : ""}`
            : "Constellation du jour, encore vide"
        }
        className="mt-1 block"
      >
        <defs>
          <radialGradient id="day-star-halo">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity=".55" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: 26 }, (_, i) => (
          <circle
            key={i}
            className="animate-twinkle"
            style={{ animationDelay: `${(rnd(i) * 3).toFixed(1)}s` }}
            cx={(rnd(i * 3 + 1) * 300).toFixed(0)}
            cy={(rnd(i * 3 + 2) * 160).toFixed(0)}
            r={(0.6 + rnd(i) * 1.1).toFixed(1)}
            fill="#EDE9FF"
            opacity=".7"
          />
        ))}

        {count > 1 && (
          <path d={path} fill="none" stroke="#EDE9FF" strokeOpacity=".75" strokeWidth="1.4" strokeDasharray="3 4" strokeLinecap="round" />
        )}

        {points.map((point, i) => (
          <g key={shown[i].id} className="animate-glow" style={{ animationDelay: `${i * 0.4}s` }}>
            <circle cx={point.x} cy={point.y} r="16" fill="url(#day-star-halo)" />
            <circle cx={point.x} cy={point.y} r="7.5" fill="none" stroke={starColor(i, count)} strokeWidth="2.5" />
            <circle cx={point.x} cy={point.y} r="3.4" fill="#FFFFFF" />
            <text
              x={point.x}
              y={point.y + (i % 2 === 0 ? 26 : -18)}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#EDE9FF"
            >
              {timeLabel(shown[i].created_at).replace("H", ":")}
            </text>
          </g>
        ))}

        {count === 0 && (
          <text x="150" y="86" textAnchor="middle" fontSize="12" fill="#D8D3FF">
            Ta première étincelle t’attend.
          </text>
        )}
      </svg>

      <div className="flex items-end justify-between gap-3">
        <p className="font-quote italic text-[15px] leading-snug text-[#D8D3FF]">
          « Une journée cousue de micro-bonheurs invisibles. »
        </p>
        <Link href="/pepites" className="flex-none text-sm font-bold text-[#FFD76A]">
          ✦ Voir l’univers
        </Link>
      </div>
    </section>
  );
}
