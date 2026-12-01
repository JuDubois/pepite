import type { Shape } from "@/lib/children";

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Étoile scintillante à quatre branches, comme dans le prototype.
function sparkle(x: number, y: number, r: number) {
  return `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
}

type ConstellationSvgProps = {
  shape: Shape;
  lit: number;
  color: string;
  // Sans fond : à poser sur une voûte déjà sombre.
  bare?: boolean;
  label: string;
};

export default function ConstellationSvg({ shape, lit, color, bare = false, label }: ConstellationSvgProps) {
  const seed = [...shape.name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const gradientId = `cons-${seed}-${lit}-${color.slice(1)}`;
  const brightest = shape.links
    .flat()
    .reduce<number[]>((degrees, point) => {
      degrees[point] = (degrees[point] ?? 0) + 1;
      return degrees;
    }, [])
    .reduce((best, degree, index, all) => (degree > (all[best] ?? 0) ? index : best), 0);

  return (
    <svg viewBox="-12 -12 124 124" role="img" aria-label={label} className="block size-full">
      <defs>
        <radialGradient id={`${gradientId}-bg`} cx=".5" cy=".42" r=".8">
          <stop offset="0" stopColor="#2D2570" />
          <stop offset="1" stopColor="#121033" />
        </radialGradient>
        <radialGradient id={`${gradientId}-halo`}>
          <stop offset="0" stopColor={color} stopOpacity=".6" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {!bare && <rect x="-12" y="-12" width="124" height="124" rx="22" fill={`url(#${gradientId}-bg)`} />}
      {Array.from({ length: 10 }, (_, i) => (
        <circle
          key={i}
          className="animate-twinkle"
          style={{ animationDelay: `${(rnd(seed + i) * 3).toFixed(1)}s` }}
          cx={(rnd(seed + i) * 116 - 8).toFixed(1)}
          cy={(rnd(seed + i + 50) * 116 - 8).toFixed(1)}
          r={(0.5 + rnd(seed + i + 9) * 0.7).toFixed(2)}
          fill="#EDE9FF"
          opacity=".6"
        />
      ))}
      {shape.links.map(([from, to]) => {
        const on = from < lit && to < lit;
        const [x1, y1] = shape.points[from];
        const [x2, y2] = shape.points[to];
        return (
          <line
            key={`${from}-${to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={on ? color : "#D2CDFF"}
            strokeOpacity={on ? 0.9 : 0.25}
            strokeWidth={on ? 1.2 : 0.8}
            strokeDasharray={on ? undefined : "1.5 3"}
            strokeLinecap="round"
          />
        );
      })}
      {shape.points.map(([x, y], index) => {
        // Arrondi : Math.sin peut différer au dernier chiffre entre serveur et navigateur.
        const radius = Math.round((index === brightest ? 4.4 : 2.6 + rnd(seed + index * 3) * 1.4) * 100) / 100;
        return index < lit ? (
          <g key={index} className="animate-glow" style={{ animationDelay: `${index * 0.3}s` }}>
            <circle cx={x} cy={y} r={(radius * 3.2).toFixed(2)} fill={`url(#${gradientId}-halo)`} />
            <path d={sparkle(x, y, Number((radius * 1.9).toFixed(2)))} fill={color} />
            <circle cx={x} cy={y} r={(radius * 0.45).toFixed(2)} fill="#fff" />
          </g>
        ) : (
          <circle key={index} cx={x} cy={y} r="1.8" fill="#D2CDFF" fillOpacity=".4" />
        );
      })}
    </svg>
  );
}
