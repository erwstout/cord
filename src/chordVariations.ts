import type { Chord, ChordShape } from "./chords";
import { movableShapes, qualities } from "./chordShapes";
import { noteToSemitone } from "./theory";

export type Variation = { shape: ChordShape; label: string };

function shapeIsIdentical(a: ChordShape, b: ChordShape): boolean {
  return a.strings.every((s, i) => s === b.strings[i]);
}

// Other places on the neck to play the same chord.
export function getVariations(chord: Chord): Variation[] {
  if (chord.tuning === "drop-d" || chord.slash) return [];
  const quality = qualities.find((q) => q.suffix === chord.suffix);
  if (!quality) return [];

  return movableShapes(quality, noteToSemitone(chord.root))
    .filter(({ shape }) => !shapeIsIdentical(chord.shape, shape))
    .map(({ name, shape }) => ({
      shape,
      label: `${name}-shape · fret ${shape.baseFret}`,
    }));
}
