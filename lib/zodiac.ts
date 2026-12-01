import type { Shape } from "./children";

// Constellations du zodiaque du prototype, avec leur légende et un conseil
// pour les repérer dans le vrai ciel.
export type ZodiacSign = Shape & {
  id: string;
  symbol: string;
  legend: string;
  tip: string;
};

export const ZODIAC: ZodiacSign[] = [
  { id: "capricorne", symbol: "♑", name: "Le Capricorne", points: [[8, 30], [36, 68], [66, 80], [92, 46], [64, 36]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], legend: "La chèvre-poisson, un grand sourire dans le ciel.", tip: "À l’automne, cherche un grand sourire d’étoiles, vers le sud." },
  { id: "verseau", symbol: "♒", name: "Le Verseau", points: [[10, 24], [30, 36], [50, 28], [70, 44], [88, 36], [60, 70]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]], legend: "Le porteur d’eau qui verse son urne.", tip: "À l’automne, cherche une zone discrète sous Pégase, vers le sud-est." },
  { id: "poissons", symbol: "♓", name: "Les Poissons", points: [[8, 64], [26, 50], [18, 34], [50, 56], [72, 66], [90, 52], [80, 32]], links: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 6], [6, 4]], legend: "Deux poissons reliés par un ruban.", tip: "À l’automne, cherche un grand V faible sous Pégase, loin des lumières." },
  { id: "belier", symbol: "♈", name: "Le Bélier", points: [[10, 70], [34, 52], [62, 40], [90, 48]], links: [[0, 1], [1, 2], [2, 3]], legend: "Le bélier à la toison d’or.", tip: "À l’automne, cherche un petit arc d’étoiles, haut vers le sud-est." },
  { id: "taureau", symbol: "♉", name: "Le Taureau", points: [[6, 10], [30, 44], [46, 58], [62, 48], [90, 16], [40, 88], [60, 86]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [2, 6]], legend: "Le taureau, avec les célèbres Pléiades sur son épaule.", tip: "En hiver, cherche le V des Hyades et l’amas des Pléiades, haut vers le sud-est." },
  { id: "gemeaux", symbol: "♊", name: "Les Gémeaux", points: [[26, 10], [46, 14], [28, 40], [48, 38], [22, 70], [50, 66], [36, 92]], links: [[0, 2], [2, 4], [1, 3], [3, 5], [2, 3], [4, 6], [5, 6]], legend: "Les jumeaux Castor et Pollux, toujours côte à côte.", tip: "En hiver, cherche deux étoiles brillantes côte à côte, Castor et Pollux." },
  { id: "cancer", symbol: "♋", name: "Le Cancer", points: [[46, 10], [48, 40], [60, 52], [82, 64], [20, 86]], links: [[0, 1], [1, 2], [2, 3], [1, 4]], legend: "Le crabe discret : peu brillant, mais malin.", tip: "Il est faible : cherche-le en soirée, loin des lumières, entre Gémeaux et Lion." },
  { id: "lion", symbol: "♌", name: "Le Lion", points: [[16, 80], [22, 56], [32, 34], [46, 20], [60, 28], [94, 50], [62, 58]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4], [6, 1]], legend: "Le roi des animaux, avec sa crinière en forme de faucille.", tip: "Au printemps, cherche une faucille, la crinière du lion, vers le sud." },
  { id: "vierge", symbol: "♍", name: "La Vierge", points: [[10, 24], [34, 32], [52, 48], [74, 36], [92, 24], [56, 72], [46, 92]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]], legend: "La déesse des moissons, guidée par la brillante Spica.", tip: "Au printemps, repère l’étoile brillante Spica, vers le sud." },
  { id: "balance", symbol: "♎", name: "La Balance", points: [[20, 62], [50, 16], [82, 58], [56, 84], [50, 50]], links: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4]], legend: "La balance de la justice, la plus discrète du zodiaque.", tip: "Discrète, elle se trouve vers le sud au début de l’été, après la Vierge." },
  { id: "scorpion", symbol: "♏", name: "Le Scorpion", points: [[84, 12], [70, 26], [60, 40], [50, 54], [44, 70], [30, 84], [16, 76], [18, 60]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], legend: "Le scorpion et son cœur rouge, Antarès.", tip: "En été, cherche l’étoile rouge Antarès, très bas vers le sud." },
  { id: "sagittaire", symbol: "♐", name: "Le Sagittaire", points: [[30, 40], [46, 30], [62, 34], [70, 50], [60, 70], [40, 72], [26, 58], [80, 26]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [3, 7]], legend: "L’archer, dont la théière pointe vers le centre de la Voie lactée.", tip: "En été, cherche une théière d’étoiles, bas vers le sud." },
];

// Premier jour de chaque signe (mois × 100 + jour), dans l’ordre de ZODIAC.
const SIGN_STARTS = [1222, 120, 219, 321, 420, 521, 621, 723, 823, 923, 1023, 1122];

export function zodiacOf(month: number, day: number): ZodiacSign {
  const key = month * 100 + day;
  // Du 1er au 19 janvier, on est encore Capricorne.
  let index = 0;
  for (let i = 1; i < SIGN_STARTS.length; i++) {
    if (key >= SIGN_STARTS[i]) index = i;
  }
  if (key >= SIGN_STARTS[0]) index = 0;
  return ZODIAC[index];
}

export function zodiacById(id: string): ZodiacSign | undefined {
  return ZODIAC.find((sign) => sign.id === id);
}

export function isValidBirthday(month: number, day: number) {
  // 2000 est bissextile : le 29 février est accepté.
  return (
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= new Date(2000, month, 0).getDate()
  );
}
