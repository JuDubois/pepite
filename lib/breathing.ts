import type { Period } from "./period";

// Durées en secondes : inspire, retiens, expire.
export const RHYTHMS = {
  "35": { phases: [3, 0, 5], label: "3 – 5", hint: "très doux" },
  "55": { phases: [5, 0, 5], label: "5 – 5", hint: "classique" },
  "46": { phases: [4, 0, 6], label: "4 – 6", hint: "apaisant" },
  "426": { phases: [4, 2, 6], label: "4 – 2 – 6", hint: "retenue légère" },
  "478": { phases: [4, 7, 8], label: "4 – 7 – 8", hint: "endormissement, plus exigeant" },
} as const;

export type RhythmId = keyof typeof RHYTHMS;

export const RHYTHM_IDS = Object.keys(RHYTHMS) as RhythmId[];

export const DURATIONS = [1, 3, 5] as const;

export type Duration = (typeof DURATIONS)[number];

export const SUGGESTED_RHYTHM: Record<Period, RhythmId> = {
  m: "55",
  j: "46",
  s: "46",
  n: "478",
};

export const SUGGESTED_DURATION: Record<Period, Duration> = {
  m: 3,
  j: 1,
  s: 3,
  n: 5,
};

export function isRhythmId(value: unknown): value is RhythmId {
  return typeof value === "string" && Object.hasOwn(RHYTHMS, value);
}

export function isDuration(value: unknown): value is Duration {
  return DURATIONS.some((duration) => duration === value);
}
