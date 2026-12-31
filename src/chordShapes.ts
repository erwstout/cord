import type { Chord, ChordShape } from "./chords";
import type { Note } from "./theory";

/** What follows the root in a chord name. Empty for major. */
export type Suffix =
  | ""
  | "m"
  | "7"
  | "m7"
  | "maj7"
  | "sus2"
  | "sus4"
  | "7sus4"
  | "5"
  | "6"
  | "m6"
  | "9"
  | "maj9"
  | "m9"
  | "add9"
  | "dim"
  | "dim7"
  | "m7b5"
  | "aug";

// A chord quality: what follows the root in the name, and how to play it.
export type Quality = {
  // What follows the root in the chord name ("" for major).
  suffix: Suffix;
  // What follows the root in the id.
  idSuffix: string;
  // Spelled out, for search ("b suspended 4").
  long: string;
  category: Chord["category"];
  // Semitones above the root.
  intervals: number[];
  // Tones a guitar voicing may leave out.
  optional?: number[];
  // Spell black-key roots the way minor keys usually do (C#m, not Dbm).
  minorSpelling?: boolean;
  // Movable shapes: frets relative to the root fret, low E to high e.
  forms: MovableForm[];
  // Open-position shapes that beat a movable one, by root.
  open?: Partial<Record<Note, ChordShape>>;
  // Chords that often follow: [semitones above the root, quality suffix].
  next: [number, Suffix][];
};

export type MovableForm = {
  // The open chord the shape comes from, which also says where the root sits:
  // E = 6th string, A = 5th string, D = 4th string. Inversions also use
  // G = 3rd string and B = 2nd string.
  name: "E" | "A" | "D" | "G" | "B";
  strings: (number | null)[];
  fingers: number[];
  // String indices of a barre, and its fret relative to the root fret.
  barre?: { from: number; to: number; offset?: number };
};

const OPEN_STRING: Record<MovableForm["name"], number> = { E: 4, A: 9, D: 2, G: 7, B: 11 };

const digits = (s: string) => [...s].map((c) => (c === "x" ? -1 : Number(c)));

// Compact notation: frets then fingers, low E to high e, "x" = muted.
export function shape(
  frets: string,
  fingers: string,
  barre?: ChordShape["barre"],
): ChordShape {
  const strings = digits(frets);
  return {
    strings,
    fingers: digits(fingers),
    ...(barre && { barre }),
    ...baseFretFor(strings),
  };
}

function baseFretFor(strings: number[]): { baseFret?: number } {
  if (Math.max(...strings) <= 4) return {};
  return { baseFret: Math.min(...strings.filter((f) => f > 0)) };
}

export function form(
  name: MovableForm["name"],
  strings: (number | null)[],
  fingers: string,
  barre?: MovableForm["barre"],
): MovableForm {
  return { name, strings, fingers: digits(fingers), barre };
}

const X = null;
const FULL = { from: 0, to: 5 };
const FROM_A = { from: 1, to: 5 };

export const qualities: Quality[] = [
  {
    suffix: "", idSuffix: "-major", long: "major", category: "Major",
    intervals: [0, 4, 7],
    forms: [
      form("E", [0, 2, 2, 1, 0, 0], "134211", FULL),
      form("A", [X, 0, 2, 2, 2, 0], "012341", FROM_A),
    ],
    next: [[5, ""], [7, ""], [9, "m"], [2, "m"]],
  },
  {
    suffix: "m", idSuffix: "-minor", long: "minor", category: "Minor",
    intervals: [0, 3, 7], minorSpelling: true,
    forms: [
      form("E", [0, 2, 2, 0, 0, 0], "134111", FULL),
      form("A", [X, 0, 2, 2, 1, 0], "013421", FROM_A),
    ],
    next: [[5, "m"], [7, "7"], [8, ""], [10, ""]],
  },
  {
    suffix: "7", idSuffix: "7", long: "dominant 7th", category: "7th",
    intervals: [0, 4, 7, 10], optional: [7],
    forms: [
      form("E", [0, 2, 0, 1, 0, 0], "131211", FULL),
      form("A", [X, 0, 2, 0, 2, 0], "013141", FROM_A),
    ],
    next: [[5, ""], [5, "m"], [5, "7"]],
  },
  {
    suffix: "m7", idSuffix: "m7", long: "minor 7th", category: "Minor 7th",
    intervals: [0, 3, 7, 10], minorSpelling: true,
    forms: [
      form("E", [0, 2, 0, 0, 0, 0], "131111", FULL),
      form("A", [X, 0, 2, 0, 1, 0], "013121", FROM_A),
    ],
    open: { B: shape("x20202", "010203") },
    next: [[5, "7"], [10, "maj7"], [5, "m7"]],
  },
  {
    suffix: "maj7", idSuffix: "maj7", long: "major 7th", category: "Major 7th",
    intervals: [0, 4, 7, 11],
    forms: [
      form("E", [0, X, 1, 1, 0, X], "103420"),
      form("A", [X, 0, 2, 1, 2, 0], "013241", FROM_A),
    ],
    open: { A: shape("x02120", "002130"), E: shape("021100", "031200") },
    next: [[2, "m7"], [5, "maj7"], [9, "m7"], [7, "7"]],
  },
  {
    suffix: "sus2", idSuffix: "sus2", long: "suspended 2", category: "Sus",
    intervals: [0, 2, 7],
    forms: [
      form("A", [X, 0, 2, 2, 0, 0], "013411", FROM_A),
      form("D", [X, X, 0, -3, -2, -2], "004123"),
    ],
    open: {
      C: shape("x30033", "010034"),
      E: shape("024400", "013400"),
      F: shape("xx3011", "003011", { fret: 1, from: 4, to: 5 }),
      G: shape("300033", "200034"),
    },
    next: [[0, ""], [0, "m"], [5, ""]],
  },
  {
    suffix: "sus4", idSuffix: "sus4", long: "suspended 4", category: "Sus",
    intervals: [0, 5, 7],
    forms: [
      form("E", [0, 2, 2, 2, 0, 0], "123411", FULL),
      form("A", [X, 0, 2, 2, 3, 0], "012341", FROM_A),
    ],
    open: {
      C: shape("x33011", "034011", { fret: 1, from: 4, to: 5 }),
      G: shape("330013", "230014"),
    },
    next: [[0, ""], [5, ""], [7, ""]],
  },
  {
    suffix: "7sus4", idSuffix: "7sus4", long: "7th suspended 4", category: "Sus",
    intervals: [0, 5, 7, 10],
    forms: [
      form("E", [0, 2, 0, 2, 0, 0], "131411", FULL),
      form("A", [X, 0, 2, 0, 3, 0], "013141", FROM_A),
    ],
    open: {
      A: shape("x02030", "001020"),
      D: shape("xx0213", "000213"),
      E: shape("020200", "010200"),
      G: shape("330011", "340011", { fret: 1, from: 4, to: 5 }),
    },
    next: [[0, "7"], [5, ""]],
  },
  {
    suffix: "5", idSuffix: "5", long: "power chord", category: "Power",
    intervals: [0, 7],
    forms: [
      form("E", [0, 2, 2, X, X, X], "134000"),
      form("A", [X, 0, 2, 2, X, X], "013400"),
    ],
    open: {
      A: shape("x022xx", "001200"),
      D: shape("xx023x", "000120"),
      E: shape("022xxx", "012000"),
    },
    next: [[5, "5"], [7, "5"], [10, "5"]],
  },
  {
    suffix: "6", idSuffix: "6", long: "major 6th", category: "6th",
    intervals: [0, 4, 7, 9], optional: [7],
    forms: [
      form("E", [0, X, -1, 1, 0, X], "201430"),
      form("A", [X, 0, 2, 2, 2, 2], "013333", { from: 2, to: 5, offset: 2 }),
    ],
    open: {
      A: shape("x02222", "001111", { fret: 2, from: 2, to: 5 }),
      C: shape("x32210", "042310"),
      D: shape("xx0202", "000102"),
      E: shape("022120", "023140"),
      F: shape("1x021x", "100320"),
      G: shape("320000", "210000"),
    },
    next: [[2, "m7"], [5, ""], [7, "7"]],
  },
  {
    suffix: "m6", idSuffix: "m6", long: "minor 6th", category: "6th",
    intervals: [0, 3, 7, 9], minorSpelling: true,
    forms: [
      form("E", [0, X, -1, 0, 0, X], "201340"),
      form("A", [X, 0, X, -1, 1, 0], "020143"),
    ],
    open: {
      A: shape("x02212", "002314"),
      Bb: shape("x1x021", "010032"),
      D: shape("xx0201", "000201"),
      E: shape("022020", "012030"),
      F: shape("1x011x", "100230"),
    },
    next: [[0, "m"], [7, "7"], [5, "m"]],
  },
  {
    suffix: "9", idSuffix: "9", long: "dominant 9th", category: "9th",
    intervals: [0, 2, 4, 7, 10],
    forms: [
      form("E", [0, 2, 0, 1, 0, 2], "131214", { from: 0, to: 4 }),
      form("A", [X, 0, -1, 0, 0, 0], "021333", { from: 3, to: 5 }),
    ],
    open: {
      A: shape("x02423", "001423"),
      Bb: shape("x10111", "010234"),
      E: shape("020102", "020103"),
    },
    next: [[5, ""], [5, "7"], [5, "m"]],
  },
  {
    suffix: "maj9", idSuffix: "maj9", long: "major 9th", category: "9th",
    intervals: [0, 2, 4, 7, 11], optional: [7],
    forms: [
      form("E", [0, X, 1, 1, 0, 2], "102314", { from: 0, to: 4 }),
      form("A", [X, 0, -1, 1, 0, X], "021430"),
    ],
    open: {
      A: shape("x02424", "001324"),
      Bb: shape("x1021x", "010320"),
      E: shape("021102", "031204"),
      G: shape("3x0202", "300102"),
    },
    next: [[2, "m7"], [5, "maj7"], [9, "m7"]],
  },
  {
    suffix: "m9", idSuffix: "m9", long: "minor 9th", category: "9th",
    intervals: [0, 2, 3, 7, 10], optional: [7], minorSpelling: true,
    forms: [
      form("E", [0, 2, 0, 0, 0, 2], "131114", { from: 0, to: 4 }),
      form("A", [X, 0, -2, 0, 0, X], "021340"),
    ],
    open: {
      A: shape("x02413", "002413"),
      B: shape("x2022x", "010230"),
      E: shape("020002", "010002"),
    },
    next: [[5, "7"], [5, "m7"], [10, "maj7"]],
  },
  {
    suffix: "add9", idSuffix: "add9", long: "added 9th", category: "9th",
    intervals: [0, 2, 4, 7],
    forms: [
      form("A", [X, 0, -1, -3, 0, X], "032140"),
      form("D", [X, X, 0, -1, -2, 0], "003214"),
    ],
    open: {
      A: shape("x02420", "001320"),
      C: shape("x32033", "021034"),
      D: shape("x54230", "043120"),
      E: shape("022102", "023104"),
      G: shape("3x0203", "200103"),
    },
    next: [[0, ""], [5, ""], [7, ""]],
  },
  {
    suffix: "dim", idSuffix: "dim", long: "diminished", category: "Dim",
    intervals: [0, 3, 6], minorSpelling: true,
    forms: [
      form("E", [0, 1, 2, 0, X, X], "123100", { from: 0, to: 3 }),
      form("A", [X, 0, 1, 2, 1, X], "012430"),
      form("D", [X, X, 0, 1, 3, 1], "001243"),
    ],
    open: {
      A: shape("x0121x", "001320"),
      D: shape("xx0131", "000132"),
      E: shape("0120xx", "012000"),
    },
    next: [[1, ""], [1, "m"]],
  },
  {
    suffix: "dim7", idSuffix: "dim7", long: "diminished 7th", category: "Dim",
    intervals: [0, 3, 6, 9], minorSpelling: true,
    forms: [
      form("E", [0, X, -1, 0, -1, X], "201310", { from: 2, to: 4, offset: -1 }),
      form("A", [X, 0, 1, -1, 1, X], "023140"),
      form("D", [X, X, 0, 1, 0, 1], "001324"),
    ],
    open: {
      A: shape("x01212", "001324"),
      Bb: shape("x1202x", "012030"),
      D: shape("xx0101", "000102"),
      E: shape("012020", "012030"),
      F: shape("1x010x", "100200"),
    },
    next: [[1, "m"], [1, ""]],
  },
  {
    suffix: "m7b5", idSuffix: "m7b5", long: "half diminished", category: "Dim",
    intervals: [0, 3, 6, 10], minorSpelling: true,
    forms: [
      form("E", [0, X, 0, 0, -1, X], "203410"),
      form("A", [X, 0, 1, 0, 1, X], "013240"),
      form("D", [X, X, 0, 1, 1, 1], "001234"),
    ],
    open: {
      A: shape("x0101x", "001020"),
      D: shape("xx0111", "000111", { fret: 1, from: 3, to: 5 }),
      E: shape("010030", "010030"),
      F: shape("1x110x", "102300"),
    },
    next: [[5, "7"], [1, ""]],
  },
  {
    suffix: "aug", idSuffix: "aug", long: "augmented", category: "Aug",
    intervals: [0, 4, 8],
    forms: [
      form("E", [0, -1, -2, -3, -3, X], "432110", { from: 3, to: 4, offset: -3 }),
      form("A", [X, 0, -1, -2, -2, X], "032110", { from: 3, to: 4, offset: -2 }),
      form("D", [X, X, 0, -1, -1, -2], "004231"),
    ],
    open: {
      A: shape("x03221", "004231"),
      B: shape("x2100x", "021000"),
      C: shape("x32110", "032110", { fret: 1, from: 3, to: 4 }),
      D: shape("xx0332", "000231"),
      E: shape("032110", "032110", { fret: 1, from: 3, to: 4 }),
      G: shape("321003", "321004"),
    },
    next: [[5, ""], [5, "m"], [0, ""]],
  },
];

const qualityBySuffix = new Map(qualities.map((q) => [q.suffix, q]));

export const isSuffix = (s: string): s is Suffix => qualityBySuffix.has(s as Suffix);

export function qualityOf(suffix: Suffix): Quality {
  const quality = qualityBySuffix.get(suffix);
  if (!quality) throw new Error(`No chord type "${suffix}"`);
  return quality;
}

// Every movable shape for this chord that needs no open strings.
export function movableShapes({ forms }: Pick<Quality, "forms">, rootSemitone: number): ChordShape[] {
  const placed: ChordShape[] = [];
  for (const f of forms) {
    const rootFret = (rootSemitone - OPEN_STRING[f.name] + 12) % 12;
    const strings = f.strings.map((o) => (o === null ? -1 : rootFret + o));
    const lowest = Math.min(...strings.filter((_, i) => f.strings[i] !== null));
    if (lowest < 1) continue;
    placed.push({
      strings,
      fingers: f.fingers,
      baseFret: lowest,
      ...(f.barre && {
        barre: {
          fret: rootFret + (f.barre.offset ?? 0),
          from: f.barre.from,
          to: f.barre.to,
        },
      }),
    });
  }
  return placed;
}

// The shape to show first: open position if there is one, else nearest the nut.
export function defaultShape(
  quality: Pick<Quality, "forms" | "open">,
  root: Note,
  rootSemitone: number,
): ChordShape {
  const open = quality.open?.[root];
  if (open) return open;
  const [best] = movableShapes(quality, rootSemitone).sort(
    (a, b) => Math.max(...a.strings) - Math.max(...b.strings),
  );
  if (!best) throw new Error(`No shape for ${root}`);
  return { ...best, baseFret: undefined, ...baseFretFor(best.strings) };
}
