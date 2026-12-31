// Small music-theory helpers shared by the chord library.

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
type Letter = (typeof LETTERS)[number];

/** A note name, such as "C", "F#" or "Bb". */
export type Note = `${Letter}${"" | "#" | "b" | "##" | "bb"}`;

const letterIndex = (note: Note) => LETTERS.indexOf(note[0] as Letter);

const LETTER_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

// Semitones above C for a note name.
export function noteToSemitone(note: Note): number {
  let s = LETTER_SEMITONES[letterIndex(note)];
  for (const accidental of note.slice(1)) s += accidental === "#" ? 1 : -1;
  return (s + 12) % 12;
}

// Spell the note `letterSteps` letters and `semitones` half-steps above `root`,
// so the third of D comes out as F# and not Gb.
function spellAbove(root: Note, letterSteps: number, semitones: number): Note {
  const letter = LETTERS[(letterIndex(root) + letterSteps) % 7];
  const target = (noteToSemitone(root) + semitones) % 12;
  const diff = ((target - noteToSemitone(letter) + 18) % 12) - 6;
  return `${letter}${diff >= 0 ? "#".repeat(diff) : "b".repeat(-diff)}` as Note;
}

// Name the notes of a chord built by skipping every other letter: root, third,
// fifth and, if there is one, seventh.
export function stackedNotes(root: Note, intervals: number[]): Note[] {
  return intervals.map((semitones, i) => spellAbove(root, 2 * i, semitones));
}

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
] as const satisfies readonly { sharp: Note; flat?: Note }[];

// The other common name for the same pitch, if it has one (C# and Db).
export function otherSpelling(note: Note): Note | undefined {
  for (const root of ROOTS) {
    if (!("flat" in root)) continue;
    if (note === root.sharp) return root.flat;
    if (note === root.flat) return root.sharp;
  }
  return undefined;
}
