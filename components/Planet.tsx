import type { Period } from "@/lib/period";

// Pseudo-aléatoire stable : les étoiles gardent leur place d’un rendu à l’autre.
function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const STAGE_LABEL = ["", "toute jeune", "qui fleurit", "pleine de vie"];

type PlanetProps = {
  period: Period;
  pepiteCount: number;
};

export default function Planet({ period, pepiteCount }: PlanetProps) {
  const stage = pepiteCount >= 10 ? 3 : pepiteCount >= 3 ? 2 : 1;
  const night = period === "n";
  const asleep = period === "n";
  const starCount = Math.min(pepiteCount + (night ? 14 : 6), night ? 40 : 26);
  const bobDuration = { m: 3.4, j: 2.4, s: 4, n: 5.5 }[period];

  return (
    <svg
      viewBox="0 0 300 260"
      width="100%"
      role="img"
      aria-label={`Ta planète, ${STAGE_LABEL[stage]}, avec ${pepiteCount} pépite${pepiteCount > 1 ? "s" : ""}`}
      className="block"
    >
      {Array.from({ length: starCount }, (_, i) => (
        <circle
          key={i}
          className="animate-twinkle"
          style={{ animationDelay: `${(rnd(i) * 3).toFixed(1)}s` }}
          cx={(8 + rnd(i * 3 + 1) * 284).toFixed(0)}
          cy={(8 + rnd(i * 3 + 2) * 244).toFixed(0)}
          r={(1 + rnd(i) * 1.6).toFixed(1)}
          fill={period === "j" || period === "m" ? "#E9C24A" : "#E0E7FF"}
        />
      ))}

      {period === "m" && (
        <>
          <circle cx="252" cy="46" r="21" fill="#FDBA74" />
          <circle cx="252" cy="46" r="13" fill="#FDE68A" />
        </>
      )}
      {period === "j" && (
        <>
          <circle cx="248" cy="40" r="17" fill="#FDE047" />
          <g className="animate-drift">
            <ellipse cx="62" cy="44" rx="26" ry="9" fill="#fff" opacity=".9" />
            <ellipse cx="80" cy="38" rx="16" ry="8" fill="#fff" opacity=".9" />
          </g>
        </>
      )}
      {period === "s" && <circle cx="252" cy="190" r="20" fill="#FB923C" opacity=".9" />}
      {night && (
        <>
          <circle cx="240" cy="48" r="16" fill="#FDE68A" />
          <circle cx="248" cy="43" r="13" fill="var(--surface-container)" />
        </>
      )}

      <circle cx="150" cy="138" r="92" fill="#FBEFC6" opacity={night || period === "s" ? 0.12 : 0.7} />

      <g className="animate-bob" style={{ animationDuration: `${bobDuration}s`, transformOrigin: "150px 138px" }}>
        <circle cx="150" cy="138" r="74" fill={stage === 1 ? "#CDE9C5" : "#BFE6B4"} />
        <ellipse cx="112" cy="104" rx="18" ry="10" fill="#A7D99E" />
        <ellipse cx="192" cy="178" rx="16" ry="9" fill="#A7D99E" />
        {stage >= 2 && <ellipse cx="196" cy="102" rx="12" ry="7" fill="#A7D99E" />}
        {stage === 3 && (
          <>
            <circle cx="104" cy="170" r="5" fill="#F9A8D4" />
            <circle cx="118" cy="182" r="4" fill="#FDE68A" />
            <circle cx="182" cy="84" r="4" fill="#F9A8D4" />
          </>
        )}

        {asleep ? (
          <path
            d="M122 136q6 6 12 0M166 136q6 6 12 0"
            stroke="#1E1B4B"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        ) : (
          <>
            <circle cx="128" cy="134" r="5" fill="#1E1B4B" />
            <circle cx="172" cy="134" r="5" fill="#1E1B4B" />
            <circle cx="130" cy="132" r="1.6" fill="#fff" />
            <circle cx="174" cy="132" r="1.6" fill="#fff" />
          </>
        )}
        <circle cx="114" cy="152" r="8" fill="#FBA4B4" opacity=".75" />
        <circle cx="186" cy="152" r="8" fill="#FBA4B4" opacity=".75" />
        <path d="M140 154q10 9 20 0" stroke="#1E1B4B" strokeWidth="3" fill="none" strokeLinecap="round" />
        {asleep && (
          <text x="200" y="98" fontSize="18" fontWeight="800" fill="var(--ink-muted)" className="animate-twinkle">
            z
          </text>
        )}
      </g>
    </svg>
  );
}
