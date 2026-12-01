import { zodiacOf } from "./zodiac";

// Enfants : chacun a un monde et une suite d’animaux-constellations.
// Chaque pépite dédiée à un enfant allume une étoile de l’animal en cours ;
// quand il est complet, il rejoint sa collection et le suivant commence.

export type WorldId = "mer" | "foret" | "jungle";

export type Child = {
  id: string;
  name: string;
  world: WorldId;
  color: string;
  birthMonth: number | null;
  birthDay: number | null;
};

export type Shape = {
  name: string;
  points: [number, number][];
  links: [number, number][];
};

export const ANIMALS = {
  renard: { name: "Renard", points: [[22, 18], [34, 42], [50, 30], [66, 42], [78, 18], [50, 74], [50, 92]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [3, 5], [5, 6]] },
  lapin: { name: "Lapin", points: [[38, 6], [42, 36], [58, 36], [62, 6], [50, 54], [36, 80], [64, 80]], links: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4], [4, 5], [4, 6]] },
  ourson: { name: "Ourson", points: [[22, 16], [36, 34], [64, 34], [78, 16], [50, 52], [34, 74], [66, 74]], links: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4], [4, 5], [4, 6], [5, 6]] },
  hibou: { name: "Hibou", points: [[24, 12], [36, 38], [64, 38], [76, 12], [50, 54], [18, 70], [82, 70]], links: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4], [1, 5], [2, 6], [5, 6]] },
  dauphin: { name: "Dauphin", points: [[10, 62], [28, 46], [48, 40], [68, 44], [86, 34], [94, 56], [40, 70]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [2, 6], [1, 6]] },
  baleine: { name: "Baleine", points: [[8, 52], [28, 36], [52, 42], [78, 56], [90, 32], [92, 68], [50, 68]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [0, 6], [6, 3]] },
  tortue: { name: "Tortue", points: [[50, 24], [22, 46], [78, 46], [50, 70], [94, 36], [8, 64], [50, 46]], links: [[0, 1], [1, 3], [3, 2], [2, 0], [2, 4], [1, 5], [6, 0], [6, 3]] },
  poisson: { name: "Poisson", points: [[10, 50], [32, 30], [58, 32], [76, 50], [58, 68], [32, 70], [94, 34]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6]] },
  singe: { name: "Singe", points: [[22, 26], [78, 26], [50, 36], [50, 60], [22, 64], [80, 66], [90, 90]], links: [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [5, 6]] },
  toucan: { name: "Toucan", points: [[18, 30], [40, 22], [60, 34], [56, 60], [34, 70], [90, 46], [96, 62]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [5, 6], [6, 3]] },
  elephant: { name: "Éléphant", points: [[20, 30], [44, 22], [70, 30], [78, 56], [56, 66], [34, 60], [48, 92]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6]] },
  serpent: { name: "Serpent", points: [[8, 70], [26, 50], [44, 66], [58, 44], [74, 60], [88, 36], [94, 18]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
} satisfies Record<string, Shape>;

export type AnimalId = keyof typeof ANIMALS;

export const WORLDS: Record<WorldId, { name: string; emoji: string; tint: string; animals: AnimalId[] }> = {
  foret: { name: "La forêt", emoji: "🌲", tint: "#E6F6EA", animals: ["renard", "lapin", "ourson", "hibou"] },
  mer: { name: "La mer", emoji: "🌊", tint: "#E3F4F8", animals: ["dauphin", "baleine", "tortue", "poisson"] },
  jungle: { name: "La jungle", emoji: "🌴", tint: "#FFF6DA", animals: ["singe", "toucan", "elephant", "serpent"] },
};

export const WORLD_IDS = Object.keys(WORLDS) as WorldId[];

export function isWorldId(value: unknown): value is WorldId {
  return typeof value === "string" && Object.hasOwn(WORLDS, value);
}

export const CHILD_COLORS = ["#FDA4AF", "#93C5FD", "#86EFAC", "#FCD34D", "#C4B5FD", "#FDBA74"];

export const CHILD_FORMATS = [
  { name: "Mot ou geste adorable", prompt: "Ce que {k} a dit ou fait d’adorable :" },
  { name: "Un progrès", prompt: "Un progrès ou une première fois de {k} :" },
  { name: "Fou rire et câlins", prompt: "Un câlin, un fou rire ou un moment partagé avec {k} :" },
  { name: "Ce que j’apprends", prompt: "Ce que {k} m’apprend en ce moment :" },
  { name: "Une phrase à garder", prompt: "Une phrase ou un son de {k} que je veux garder :" },
];

export function childSign(child: Pick<Child, "birthMonth" | "birthDay">) {
  return child.birthMonth && child.birthDay ? zodiacOf(child.birthMonth, child.birthDay) : null;
}

// Son signe du zodiaque d’abord (s’il a un anniversaire), puis les animaux
// de son monde, puis ceux des autres mondes. Le signe n’est pas répété.
function shapeSequence(child: Pick<Child, "world" | "birthMonth" | "birthDay">) {
  const animals: Shape[] = [child.world, ...WORLD_IDS.filter((id) => id !== child.world)]
    .flatMap((id) => WORLDS[id].animals)
    .map((id) => ANIMALS[id]);
  const sign = childSign(child);
  return { first: sign ? [sign as Shape] : [], loop: animals };
}

export function childProgress(child: Pick<Child, "world" | "birthMonth" | "birthDay">, pepiteCount: number) {
  const { first, loop } = shapeSequence(child);
  const at = (index: number) => (index < first.length ? first[index] : loop[(index - first.length) % loop.length]);
  const completed: Shape[] = [];
  let remaining = pepiteCount;
  let index = 0;

  while (remaining >= at(index).points.length) {
    remaining -= at(index).points.length;
    completed.push(at(index));
    index++;
  }

  // Juste complété : on montre la constellation terminée plutôt qu’une nouvelle vide.
  const justCompleted = pepiteCount > 0 && remaining === 0;
  const shape = justCompleted ? completed[completed.length - 1] : at(index);

  return {
    shape,
    lit: justCompleted ? shape.points.length : remaining,
    total: shape.points.length,
    complete: justCompleted,
    completed,
  };
}
