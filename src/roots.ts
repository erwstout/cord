import type { Chord } from "./chords";
import { noteToSemitone } from "./theory";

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

/** Index into ROOTS, so C# and Db land on the same key. */
export function rootOf(chord: Chord): number {
  return noteToSemitone(chord.root);
}

/** Same type of chord on another root: Asus4 and Bsus4, or C/G and D/A. */
export function sameKind(a: Chord, b: Chord): boolean {
  const bass = (c: Chord) =>
    c.slash ? (noteToSemitone(c.slash.bass) - rootOf(c) + 12) % 12 : null;
  return a.suffix === b.suffix && bass(a) === bass(b);
}
