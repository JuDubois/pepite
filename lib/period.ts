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

export const PERIOD_GREETING: Record<Period, string> = {
  m: "Un mantra à tester aujourd’hui : « Je fais une chose à la fois. »",
  j: "Une minute pour souffler, au rythme apaisant ?",
  s: "Résume ta journée, dis un merci, note une petite victoire.",
  n: "Pas de pression, on ralentit. Garde l’écran bas et les yeux mi-clos.",
};

export const PLANET_MESSAGES: Record<Period, string[]> = {
  m: [
    "Bâillement général sur la planète. Le soleil se lève tout doucement.",
    "Les Lumignons s’étirent. Toi aussi, si tu veux.",
    "Nouveau jour, nouvelle pépite à trouver.",
  ],
  j: [
    "Grand soleil sur la planète, les Pétillants sont déjà partout.",
    "Une petite pause ? Les nuages te saluent.",
    "Psst… ta planète a bâillé. C’est bon signe.",
  ],
  s: [
    "Le soleil se couche, les lumières s’allument une à une.",
    "Les Scintilles font l’inventaire de ta journée.",
    "Un merci avant la nuit ? Les Lumignons adorent ça.",
  ],
  n: [
    "Chut… les Roupillons dorment en tas.",
    "La lune veille sur ta planète. Tu peux fermer les yeux.",
    "Tout est calme. Respire doucement.",
  ],
};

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
