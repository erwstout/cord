import { chords, makeSlashChord, type Chord } from "./chords";
import { defaultShape, form, qualities, shape, type Quality } from "./chordShapes";
import type { InversionMode } from "./progressions";
import { noteToSemitone, stackedNotes } from "./theory";

type Inversion = Exclude<InversionMode, "root">;
type Shapes = Pick<Quality, "forms" | "open">;

const X = null;

// Major and minor inversions are in the chord library as slash chords. These are
// the sevenths. Every shape has all four notes, and the bass is its lowest.
const seventhShapes: Record<string, Record<Inversion, Shapes>> = {
  "7": {
    first: {
      forms: [
        form("B", [X, X, 1, 2, 0, 2], "002314"),
        form("D", [2, X, 0, 2, 1, X], "301420"),
      ],
      open: {
        A: shape("x42223", "031112", { fret: 2, from: 2, to: 4 }),
        B: shape("xx1202", "001203"),
        G: shape("x20001", "020001"),
      },
    },
    second: {
      forms: [
        form("B", [2, X, 1, 2, 0, X], "302410"),
        form("D", [X, 0, 0, -1, 1, X], "023140"),
        form("G", [X, X, 0, 0, 0, 1], "001112", { from: 2, to: 4 }),
      ],
      open: {
        A: shape("002020", "001020"),
        D: shape("x00212", "000213"),
        Eb: shape("x11023", "011023", { fret: 1, from: 1, to: 2 }),
        E: shape("x22130", "023140"),
        G: shape("xx0001", "000001"),
      },
    },
  },
  m7: {
    first: {
      forms: [
        form("B", [X, X, 0, 2, 0, 2], "001314", { from: 2, to: 4 }),
        form("D", [1, X, 0, 2, 1, X], "201430"),
      ],
      open: {
        B: shape("xx0202", "000102"),
        E: shape("320000", "210000"),
      },
    },
    second: {
      forms: [
        form("B", [2, X, 0, 2, 0, X], "301410", { from: 2, to: 4 }),
        form("D", [X, 0, 0, -2, 1, X], "023140"),
        form("G", [X, X, 0, 0, -1, 1], "002314"),
      ],
      open: {
        A: shape("002010", "002010"),
        D: shape("x00211", "000211", { fret: 1, from: 4, to: 5 }),
        E: shape("x22030", "012030"),
        G: shape("x53333", "031111", { fret: 3, from: 2, to: 5 }),
      },
    },
  },
  maj7: {
    first: {
      forms: [
        form("B", [X, X, 1, 3, 0, 2], "002413"),
        form("D", [2, X, 0, 2, 2, X], "201340"),
      ],
      open: {
        B: shape("xx1302", "001302"),
        G: shape("x20002", "010002"),
      },
    },
    second: {
      forms: [
        form("B", [2, X, 1, 3, 0, X], "302410"),
        form("D", [X, 0, 0, -1, 2, X], "023140"),
        form("G", [X, X, 0, 0, 0, 2], "001113", { from: 2, to: 4 }),
      ],
      open: {
        A: shape("002120", "002130"),
        D: shape("x00222", "000111", { fret: 2, from: 3, to: 5 }),
        Eb: shape("x1103x", "012030"),
        E: shape("x21100", "031200"),
        G: shape("xx0002", "000001"),
      },
    },
  },
};

const chordsByName = new Map(chords.map((c) => [c.name, c]));
const cache = new Map<string, Chord>();

/**
 * The same chord with its third (first inversion) or fifth (second inversion) as
 * the lowest note. Chords that have no such version come back unchanged: ones
 * with a bass note already chosen, other tunings, and types such as sus or power.
 */
export function invert(chord: Chord, mode: InversionMode): Chord {
  if ((mode !== "first" && mode !== "second") || chord.slash || chord.tuning) return chord;
  const quality = qualities.find((q) => q.suffix === chord.suffix);
  if (!quality) return chord;

  const notes = stackedNotes(chord.root, quality.intervals);
  const bass = notes[mode === "first" ? 1 : 2];
  const name = `${chord.name}/${bass}`;

  const sevenths = seventhShapes[chord.suffix]?.[mode];
  if (!sevenths) return chord.suffix === "" || chord.suffix === "m" ? (chordsByName.get(name) ?? chord) : chord;

  let inverted = cache.get(name);
  if (!inverted) {
    const shape = defaultShape(sevenths, chord.root, noteToSemitone(chord.root));
    cache.set(name, (inverted = makeSlashChord(chord.name, bass, shape)));
  }
  return inverted;
}
