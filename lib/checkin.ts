import type { Period } from "./period";

// Check-in du jour : nuit, humeur du matin (aube et journée) ou du soir
// (soir et nuit), et mode « journée dure ».
export type Checkin = {
  day: string;
  sleep: number | null;
  moodMorning: number | null;
  moodEvening: number | null;
  hardDay: boolean;
};

export type MoodSlot = "morning" | "evening";

export type CheckinChange =
  | { field: "sleep"; value: 1 | 2 | 3 }
  | { field: "mood_morning" | "mood_evening"; value: 1 | 2 | 3 | 4 | 5 }
  | { field: "hard_day"; value: boolean };

export function moodSlotOf(period: Period): MoodSlot {
  return period === "s" || period === "n" ? "evening" : "morning";
}

export const SLEEP_OPTIONS = [
  { value: 1, label: "Courte" },
  { value: 2, label: "Correcte" },
  { value: 3, label: "Bonne" },
];

export const MOODS = [
  { value: 1, label: "Épuisé·e" },
  { value: 2, label: "Bof" },
  { value: 3, label: "Ça va" },
  { value: 4, label: "Bien" },
  { value: 5, label: "Super" },
];

export const MOOD_QUESTION: Record<Period, string> = {
  m: "Ton humeur ce matin ?",
  j: "Ton humeur en ce moment ?",
  s: "Ton humeur ce soir ?",
  n: "Ton humeur ce soir ?",
};

// Formats de pépite plus doux, proposés les jours difficiles.
export const HARD_DAY_FORMATS = [
  { name: "Le supportable", prompt: "Qu’est-ce qui a été supportable, ou même un tout petit peu doux ?" },
  { name: "Un petit répit", prompt: "Un moment de répit, même de 30 secondes :" },
  { name: "Un mot pour moi", prompt: "Ce que je dirais à un ami à ma place aujourd’hui :" },
];

export const HARD_DAY_MESSAGES = [
  "Pas grave. Aujourd’hui, on fait petit.",
  "Tu fais déjà beaucoup. Vraiment.",
  "Les Roupillons te prêtent un coin de sieste.",
  "Un jour dur ne dit rien de toi comme parent.",
];

// Pourcentage de « paix » : moyenne de toutes les humeurs notées, sur 5.
export function peacePercent(checkins: Checkin[]) {
  const moods = checkins.flatMap((checkin) =>
    [checkin.moodMorning, checkin.moodEvening].filter((mood): mood is number => mood !== null),
  );
  if (moods.length === 0) return null;
  return Math.round((moods.reduce((sum, mood) => sum + mood, 0) / moods.length / 5) * 100);
}
