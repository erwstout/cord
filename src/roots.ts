import type { Chord } from "./chords";

const NATURALS: Record<string, number> = {
  C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11,
};

/** The twelve roots in keyboard order. Black keys carry both spellings. */
export const ROOTS = [
  { sharp: "C" },
  { sharp: "C#", flat: "Db" },
  { sharp: "D" },
  { sharp: "D#", flat: "Eb" },
  { sharp: "E" },
  { sharp: "F" },
  { sharp: "F#", flat: "Gb" },
  { sharp: "G" },
  { sharp: "G#", flat: "Ab" },
  { sharp: "A" },
  { sharp: "A#", flat: "Bb" },
  { sharp: "B" },
] as const satisfies readonly { sharp: string; flat?: string }[];

/** Index into ROOTS for a chord, read from the start of its name. */
export function rootOf(chord: Chord): number {
  const m = chord.name.match(/^([A-G])([b#]?)/);
  if (!m) return -1;
  const shift = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  return (NATURALS[m[1]] + shift + 12) % 12;
}

/** The lowest note of a slash chord such as C/G, or null. */
export function bassOf(chord: Chord): string | null {
  return chord.name.match(/\/([A-G][b#]?)$/)?.[1] ?? null;
}

/** What follows the root: "sus4" for Asus4, "" for a plain major. */
export function suffixOf(chord: Chord): string {
  return chord.name.replace(/^[A-G][b#]?/, "");
}
