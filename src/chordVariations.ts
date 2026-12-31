import type { Chord, ChordShape } from "./chords";
import { movableShapes, qualityOf } from "./chordShapes";
import { noteToSemitone } from "./theory";

const sameFrets = (a: ChordShape, b: ChordShape) => a.strings.every((s, i) => s === b.strings[i]);

// Other places on the neck to play the same chord.
export function getVariations(chord: Chord): ChordShape[] {
  if (chord.tuning === "drop-d" || chord.slash) return [];
  return movableShapes(qualityOf(chord.suffix), noteToSemitone(chord.root)).filter(
    (shape) => !sameFrets(chord.shape, shape),
  );
}
