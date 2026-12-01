// Moments de la journée : ils pilotent le thème (clair le jour, ciel
// étoilé le soir et la nuit), les formats de pépite proposés et le
// rythme de respiration suggéré.

export type Period = "m" | "j" | "s" | "n";

export function periodOf(date: Date): Period {
  const hour = date.getHours();
  if (hour >= 7 && hour < 10) return "m";
  if (hour >= 10 && hour < 17) return "j";
  if (hour >= 17 && hour < 21) return "s";
  return "n";
}

// Même règle que periodOf, en script autonome : le layout l’exécute avant
// le premier affichage pour éviter un flash du mauvais thème.
export const PERIOD_INIT_SCRIPT = `(function(){try{var h=new Date().getHours();document.documentElement.dataset.period=h>=7&&h<10?"m":h>=10&&h<17?"j":h>=17&&h<21?"s":"n"}catch(e){}})();`;

export const PERIODS: { id: Period; label: string; hours: string }[] = [
  { id: "m", label: "Aube", hours: "7h–10h" },
  { id: "j", label: "Journée", hours: "10h–17h" },
  { id: "s", label: "Soir", hours: "17h–21h" },
  { id: "n", label: "Nuit", hours: "21h–7h" },
];

// Textes des maquettes « Accueil – Douceur » et « Galaxie des Pépites ».
export const PERIOD_TEXT: Record<
  Period,
  { caps: string; pill: string; mood: string; title: string; subtitle: string }
> = {
  m: {
    caps: "Aube & douceur",
    pill: "Aube dorée",
    mood: "Douceur d’aurore",
    title: "L’Aube des Merveilles",
    subtitle: "dans votre ciel, dans la douceur du matin.",
  },
  j: {
    caps: "Douceur du jour & étincelles",
    pill: "Midi solaire",
    mood: "Havre de tendresse",
    title: "La Journée des Merveilles",
    subtitle: "illuminent déjà votre ciel aujourd’hui. Respirez, tout va bien.",
  },
  s: {
    caps: "Crépuscule & poussière d’étoiles",
    pill: "Crépuscule",
    mood: "Nuit douce tombante",
    title: "La Voûte Apaisante",
    subtitle: "déposées dans la quiétude du soir.",
  },
  n: {
    caps: "Nuit étoilée & paisible",
    pill: "Nuit étoilée",
    mood: "Sommeil bienveillant",
    title: "La Nuit Étoilée",
    subtitle: "veillent sur votre nuit.",
  },
};

export const GENTLE_QUOTES = [
  "Un ciel bienveillant qui veille sur vous chaque jour.",
  "Être un parent imparfait mais présent est déjà un cadeau inestimable.",
  "Chaque petite lumière compte.",
  "Doucement, c’est aussi avancer.",
];

// Jauge de sérénité : un niveau par palier de jours où l’on a pris soin de soi.
const LEVEL_STEPS = [0, 3, 7, 14, 30, 60, 100];
const LEVEL_NAMES = ["Éveil", "Douceur", "Calme retrouvé", "Sérénité", "Lumière", "Rayonnement", "Voûte infinie"];

export function serenityLevel(activeDays: number) {
  let index = 0;
  while (index < LEVEL_STEPS.length - 1 && activeDays >= LEVEL_STEPS[index + 1]) index++;
  const last = index === LEVEL_STEPS.length - 1;
  const from = LEVEL_STEPS[index];
  const to = last ? from : LEVEL_STEPS[index + 1];
  return {
    level: index + 1,
    name: LEVEL_NAMES[index],
    progress: last ? 1 : (activeDays - from) / (to - from),
    daysLeft: last ? 0 : to - activeDays,
  };
}

export type PepiteFormat = {
  name: string;
  prompt: string;
  periods: Period[];
};

export const PEPITE_FORMATS: PepiteFormat[] = [
  { name: "Phrase éclair", prompt: "Aujourd’hui, j’ai aimé…", periods: ["j", "s", "m"] },
  { name: "Trois mots", prompt: "Ma journée en trois mots :", periods: ["j"] },
  { name: "Météo intérieure", prompt: "Si mon humeur était une météo, ce serait… et pourquoi ?", periods: ["j"] },
  { name: "Souvenir sensoriel", prompt: "Un son, une odeur ou une lumière que j’ai aimés aujourd’hui :", periods: ["j"] },
  { name: "Message de merci", prompt: "Un merci pour quelqu’un, même sans l’envoyer :", periods: ["s"] },
  { name: "Mini-victoire", prompt: "Une petite chose dont je suis fier·e :", periods: ["s"] },
  { name: "Intention du jour", prompt: "Aujourd’hui, j’aimerais…", periods: ["m"] },
  { name: "Mantra à tester", prompt: "Un mantra pour ma journée, avec mes mots :", periods: ["m"] },
  { name: "Résumé de journée", prompt: "Ce qui a marqué ma journée, en une ou deux phrases :", periods: ["s"] },
  { name: "Avant et après", prompt: "Ce matin je me sentais… ce soir je me sens…", periods: ["s"] },
  { name: "Pensée douce", prompt: "Une pensée douce à laisser avant de dormir :", periods: ["n"] },
  { name: "Fierté de parent", prompt: "Une chose que j’ai bien gérée comme parent aujourd’hui, même minuscule :", periods: ["j", "s"] },
];

export const FORMAT_NAMES = new Set(PEPITE_FORMATS.map((format) => format.name));

export function formatsFor(period: Period): PepiteFormat[] {
  return PEPITE_FORMATS.filter((format) => format.periods.includes(period));
}

// Clé de jour local (AAAA-MM-JJ) : les dates sont stockées en UTC,
// mais « aujourd’hui » se compte dans le fuseau de la personne.
export function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
