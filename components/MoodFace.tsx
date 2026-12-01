// Petits visages au trait pour l’humeur, du plus fatigué (1) au plus joyeux (5).
// Trait épais et arrondi, dans l’esprit des pictogrammes dessinés à la main.

const HAPPY_EYES = "M28 44Q35 36 42 44M58 44Q65 36 72 44";
const DOT_EYES = (
  <>
    <circle cx="36" cy="44" r="3.6" fill="currentColor" stroke="none" />
    <circle cx="64" cy="44" r="3.6" fill="currentColor" stroke="none" />
  </>
);

const FEATURES: Record<number, React.ReactNode> = {
  // Épuisé·e : paupières tombantes et bâillement.
  1: (
    <>
      <path d="M27 42Q35 49 43 42M57 42Q65 49 73 42" />
      <ellipse cx="50" cy="66" rx="7" ry="10" />
      <path d="M44 70Q50 67 56 70" strokeWidth="3" />
    </>
  ),
  // Bof : petits yeux, joues roses, bouche qui hésite.
  2: (
    <>
      {DOT_EYES}
      <ellipse cx="33" cy="53" rx="4.5" ry="2.3" strokeWidth="2.2" />
      <ellipse cx="67" cy="53" rx="4.5" ry="2.3" strokeWidth="2.2" />
      <path d="M39 68Q44 62 50 66Q56 70 61 64" />
    </>
  ),
  // Ça va : calme, bouche droite.
  3: (
    <>
      {DOT_EYES}
      <path d="M41 66H59" />
    </>
  ),
  // Bien : yeux plissés et doux sourire.
  4: (
    <>
      <path d={HAPPY_EYES} />
      <path d="M35 61Q50 73 65 61" />
    </>
  ),
  // Super : yeux plissés et grand rire.
  5: (
    <>
      <path d={HAPPY_EYES} />
      <path d="M35 57H65Q64 79 50 79Q36 79 35 57Z" />
    </>
  ),
};

type MoodFaceProps = {
  value: number;
  size?: number;
};

export default function MoodFace({ value, size = 36 }: MoodFaceProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="50" cy="50" r="42" />
      {FEATURES[value]}
    </svg>
  );
}
