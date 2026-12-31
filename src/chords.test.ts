import { describe, expect, it } from "vitest";
import { chords, findChord, searchChords, type Chord, type ChordShape } from "./chords";
import { qualities } from "./chordShapes";
import { getVariations } from "./chordVariations";
import { invert } from "./inversions";
import { generateProgression, vibes } from "./progressions";
import { noteToSemitone } from "./theory";

const OPEN = { standard: [40, 45, 50, 55, 59, 64], "drop-d": [38, 45, 50, 55, 59, 64] };

// Checks that a shape sounds the chord it is named for, and can be played.
function problems(chord: Chord, shape: ChordShape): string[] {
  const out: string[] = [];
  const open = OPEN[chord.tuning ?? "standard"];
  const pitches = shape.strings.flatMap((f, i) => (f < 0 ? [] : [open[i] + f]));
  const quality = qualities.find((q) => q.suffix === chord.suffix)!;
  const root = noteToSemitone(chord.root);
  const played = new Set(pitches.map((p) => (p - root + 120) % 12));
  const bass = noteToSemitone(chord.slash?.bass ?? chord.root);
  const allowed = new Set(quality.intervals);
  if (chord.slash) allowed.add((bass - root + 12) % 12);

  for (const p of played) if (!allowed.has(p)) out.push(`wrong note +${p}`);
  for (const i of quality.intervals)
    if (!played.has(i) && !quality.optional?.includes(i)) out.push(`missing +${i}`);
  if (Math.min(...pitches) % 12 !== bass) out.push("wrong bass");

  const fretted = shape.strings.filter((f) => f > 0);
  const base = shape.baseFret ?? 1;
  if (fretted.some((f) => f < base || f > base + 4)) out.push("off the diagram");

  // Each finger holds one fret, and is on several strings only as a barre.
  const fingers = shape.fingers!;
  if (fingers.length !== 6 || shape.strings.length !== 6) out.push("not six strings");
  shape.strings.forEach((f, i) => {
    if (f > 0 !== fingers[i] > 0) out.push(`string ${i}: finger ${fingers[i]} on fret ${f}`);
  });
  for (const n of [1, 2, 3, 4]) {
    const frets = shape.strings.filter((_, i) => fingers[i] === n);
    if (new Set(frets).size > 1) out.push(`finger ${n} on two frets`);
  }
  for (let a = 0; a < 6; a++)
    for (let b = 0; b < 6; b++)
      if (fingers[a] && fingers[b] && fingers[a] < fingers[b] && shape.strings[a] > shape.strings[b])
        out.push(`fingers ${fingers[a]} and ${fingers[b]} crossed`);
  if (shape.barre) {
    const { fret, from, to } = shape.barre;
    if (shape.strings[from] !== fret || shape.strings[to] !== fret) out.push("barre ends off its fret");
    if (shape.strings.slice(from, to + 1).some((f) => f >= 0 && f < fret)) out.push("barre covers a lower note");
  }
  return out;
}

describe("chord library", () => {
  it("has unique ids and names", () => {
    expect(new Set(chords.map((c) => c.id)).size).toBe(chords.length);
    const standard = chords.filter((c) => !c.tuning);
    expect(new Set(standard.map((c) => c.name)).size).toBe(standard.length);
  });

  it("keeps ids that saved songs use", () => {
    const ids = new Set(chords.map((c) => c.id));
    const saved =
      "c-major d-major e-major f-major g-major a-major b-major a-minor d-minor e-minor f-minor g-minor b-minor " +
      "a7 b7 c7 d7 e7 g7 am7 dm7 em7 cmaj7 dmaj7 fmaj7 gmaj7 asus2 asus4 dsus2 dsus4 esus4 " +
      "d-major-drop-d d-minor-drop-d d7-drop-d dmaj7-drop-d dsus2-drop-d dsus4-drop-d e-minor-drop-d g-major-drop-d a-major-drop-d";
    expect(saved.split(" ").filter((id) => !ids.has(id))).toEqual([]);
  });

  it("only suggests chords that exist", () => {
    const ids = new Set(chords.map((c) => c.id));
    expect(chords.flatMap((c) => c.next ?? []).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("has correct, playable shapes", () => {
    const bad = chords.flatMap((c) =>
      [c.shape, ...getVariations(c)].flatMap((s) =>
        problems(c, s).map((p) => `${c.id} ${s.strings}: ${p}`),
      ),
    );
    expect(bad).toEqual([]);
  });
});

describe("inversions", () => {
  const byName = (name: string) => chords.find((c) => c.name === name && !c.tuning)!;
  const named = (name: string, mode: "first" | "second") => invert(byName(name), mode).name;
  const invertible = chords.filter((c) => !c.tuning && !c.slash && ["", "m", "7", "m7", "maj7"].includes(c.suffix));

  it("has a correct, playable first and second inversion on every root", () => {
    expect(invertible.length).toBe(60);
    const bad = invertible.flatMap((c) =>
      (["first", "second"] as const).flatMap((mode) => {
        const inverted = invert(c, mode);
        const interval = qualities.find((q) => q.suffix === c.suffix)!.intervals[mode === "first" ? 1 : 2];
        const bass = (noteToSemitone(c.root) + interval) % 12;
        const out = problems(inverted, inverted.shape);
        if (!inverted.slash || noteToSemitone(inverted.slash.bass) !== bass) out.push("not inverted");
        return out.map((p) => `${inverted.name} ${inverted.shape.strings}: ${p}`);
      }),
    );
    expect(bad).toEqual([]);
  });

  it("names them after the lowest note", () => {
    expect([named("C", "first"), named("C", "second")]).toEqual(["C/E", "C/G"]);
    expect([named("C#m", "first"), named("Bb7", "first")]).toEqual(["C#m/E", "Bb7/D"]);
    expect(invert(byName("Cmaj7"), "first").slash!.chordNotes).toEqual(["C", "E", "G", "B"]);
  });

  it("leaves everything else alone", () => {
    for (const c of chords) {
      expect(invert(c, "root")).toBe(c);
      expect(invert(c, "banana" as "root")).toBe(c);
      if (!invertible.includes(c)) expect(invert(c, "first")).toBe(c);
    }
  });
});

describe("search", () => {
  const first = (q: string) => searchChords(q)[0]?.name;
  it.each([
    ["Bsus4", "Bsus4"], ["b sus4", "Bsus4"], ["C/G", "C/G"], ["c over g", "C/G"],
    ["a#", "Bb"], ["Gbm", "F#m"], ["c minor", "Cm"], ["b♭7", "Bb7"], ["d", "D"], ["c major 7", "Cmaj7"],
    ["CM7", "Cmaj7"], ["cm7", "Cm7"], ["Cmin7", "Cm7"], ["CM", "C"], ["C/A#", "C/Bb"], ["D#/G", "Eb/G"], ["D/Gb", "D/F#"],
  ])("%s finds %s first", (q, name) => expect(first(q)).toBe(name));
  it("finds every slash chord by type", () => {
    expect(searchChords("slash").every((c) => c.slash)).toBe(true);
    expect(searchChords("slash").length).toBe(chords.filter((c) => c.slash).length);
  });
});

describe("generated progressions", () => {
  it("stay in the chosen key", () => {
    // Minor keys may borrow the major chord on the fifth, for its leading note.
    const inKey = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
    for (const vibe of vibes)
      for (let root = 0; root < 12; root++)
        for (let i = 0; i < 20; i++) {
          const steps = generateProgression(vibe, root).map(
            (id) => (noteToSemitone(findChord(id)!.root) - root + 12) % 12,
          );
          expect(steps).toContain(0);
          const scale = vibe === "post-rock" ? inKey.major : inKey.minor;
          expect(steps.filter((s) => !scale.includes(s))).toEqual([]);
        }
  });
});
