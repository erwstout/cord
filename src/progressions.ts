import { chordId } from "./chords";
import type { Suffix } from "./chordShapes";
import {
  downloadDocument,
  isRecord,
  loadDocument,
  newId,
  parseSections,
  saveDocument,
  type Section,
} from "./documents";

export const vibeLabels = {
  "post-rock": { genre: "Post-Rock", mood: "Cinematic" },
  industrial: { genre: "Industrial", mood: "Harsh" },
  "noise-rock": { genre: "Noise Rock", mood: "Heavy" },
  "post-punk": { genre: "Post-Punk", mood: "Minimal" },
  "stoner-doom": { genre: "Stoner/Doom", mood: "Dark" },
} as const;

export type VibeType = keyof typeof vibeLabels;
export const vibes = Object.keys(vibeLabels) as VibeType[];

export const TEMPO = { min: 40, max: 180, step: 5 } as const;

/** Every setting picked from a list. The types and the import check follow it. */
export const settingOptions = {
  timeSignature: ["4/4", "3/4", "6/8", "5/4", "7/4"],
  // Beats spent on each chord.
  repetitionCount: [1, 2, 4, 8],
  capoPosition: [0, 2, 3, 5, 7, 9, 12],
  intensityLevel: ["quiet", "medium", "loud"],
  arpeggiation: ["block", "arpeggio"],
  relativeKey: ["major", "minor"],
  susResolution: ["major", "minor", "none"],
  inversionMode: ["root", "first", "second"],
  tensionCurve: ["ascending", "descending", "plateau", "wave"],
} as const;

type SettingOptions = typeof settingOptions;

export type ProgressionModifiers = {
  -readonly [K in keyof SettingOptions]: SettingOptions[K][number];
} & { tempo: number };

export type InversionMode = ProgressionModifiers["inversionMode"];

export const DEFAULT_MODIFIERS: ProgressionModifiers = {
  tempo: 100,
  timeSignature: "4/4",
  repetitionCount: 2,
  capoPosition: 0,
  intensityLevel: "medium",
  arpeggiation: "block",
  relativeKey: "minor",
  susResolution: "major",
  inversionMode: "root",
  tensionCurve: "ascending",
};

export type ProgressionBlock = Section & {
  modifiers: Partial<ProgressionModifiers>;
};

export type ProgressionCollection = {
  version: 1;
  title: string;
  vibe: VibeType;
  /** The key, as semitones above C. */
  root: number;
  blocks: ProgressionBlock[];
  defaults: Partial<ProgressionModifiers>;
};

const STORAGE_KEY = "cord.progression.v1";

// Each step is semitones above the key, and the chord types to pick from.
type ProgressionPattern = [semitones: number, suffixes: Suffix[]][];

const patterns: Record<VibeType, ProgressionPattern[]> = {
  "post-rock": [
    [[0, [""]], [5, ["", "maj7"]], [7, [""]], [0, [""]]],
    [[0, [""]], [5, [""]], [7, [""]], [9, ["m"]]],
    [[0, [""]], [9, ["m"]], [5, [""]], [7, [""]]],
    [[0, [""]], [0, ["maj7"]], [5, [""]], [7, [""]]],
  ],
  // The rest are in minor keys, where the sixth and seventh steps are 8 and 10.
  industrial: [
    [[0, ["m"]], [10, [""]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [0, ["m"]]],
    [[0, ["m"]], [10, ["7"]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [10, ["7"]], [0, ["m"]]],
  ],
  "noise-rock": [
    [[0, ["m"]], [5, ["m"]], [0, ["m"]]],
    [[0, ["m"]], [10, [""]], [7, [""]], [0, ["m"]]],
    [[0, ["m"]], [7, [""]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [10, [""]], [0, ["m"]]],
  ],
  "post-punk": [
    [[0, ["m"]], [10, ["", "7"]]],
    [[0, ["m"]], [5, ["m"]]],
    [[8, [""]], [10, [""]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [10, [""]]],
    [[0, ["m"]], [7, [""]], [0, ["m"]]],
  ],
  "stoner-doom": [
    [[0, ["m"]], [10, ["", "7"]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [0, ["m"]]],
    [[0, ["m"]], [5, ["m"]], [10, [""]], [0, ["m"]]],
    [[0, ["m"]], [7, ["m"]], [0, ["m"]]],
    [[0, ["m"]], [10, ["7"]], [5, ["m"]], [0, ["m"]]],
  ],
};

const pickOne = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Chord ids for a random progression in the key `root` semitones above C. */
export function generateProgression(vibe: VibeType, root: number): string[] {
  return pickOne(patterns[vibe]).map(([up, suffixes]) => chordId(pickOne(suffixes), root + up));
}

export const vibeTempo: Record<VibeType, number> = {
  "stoner-doom": 60, // Sleep, Kyuss: 50-70 BPM
  "post-rock": 90, // Russian Circles, Mogwai: 85-95 BPM
  industrial: 85, // Nine Inch Nails: 80-90 BPM
  "noise-rock": 105, // Drug Church, Knocked Loose: 95-120 BPM
  "post-punk": 105, // Gouge Away, Single Mothers: 90-120 BPM
};

export const newBlock = (): ProgressionBlock => ({
  id: newId(),
  label: "Section",
  chordIds: [],
  modifiers: {},
});

export function emptyProgression(vibe: VibeType, root = 0): ProgressionCollection {
  return {
    version: 1,
    title: "Untitled progression",
    vibe,
    root,
    defaults: { ...DEFAULT_MODIFIERS, tempo: vibeTempo[vibe] },
    blocks: [newBlock()],
  };
}

/** Keeps the settings that make sense and drops the rest. */
export function parseModifiers(value: unknown): Partial<ProgressionModifiers> {
  if (!isRecord(value)) return {};
  const valid = Object.entries(value).filter(([key, v]) => {
    if (key === "tempo") return typeof v === "number" && v >= TEMPO.min && v <= TEMPO.max;
    if (!Object.hasOwn(settingOptions, key)) return false;
    const options: readonly unknown[] = settingOptions[key as keyof SettingOptions];
    return options.includes(v);
  });
  return Object.fromEntries(valid);
}

const isVibe = (value: unknown): value is VibeType => vibes.some((v) => v === value);

const isRoot = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < 12;

export function validateCollection(value: unknown): ProgressionCollection | null {
  if (!isRecord(value) || value.version !== 1) return null;
  const { title, vibe, root } = value;
  if (typeof title !== "string" || !isVibe(vibe)) return null;
  const blocks = parseSections(value.blocks, (section, raw) => ({
    ...section,
    modifiers: parseModifiers(raw.modifiers),
  }));
  if (!blocks) return null;
  return {
    version: 1,
    title,
    vibe,
    root: isRoot(root) ? root : 0, // missing from older saves
    blocks,
    defaults: parseModifiers(value.defaults),
  };
}

export const loadProgression = (): ProgressionCollection =>
  loadDocument(STORAGE_KEY, validateCollection) ?? emptyProgression("post-rock");

export const saveProgression = (progression: ProgressionCollection): void =>
  saveDocument(STORAGE_KEY, progression);

export const exportProgression = (progression: ProgressionCollection): void =>
  downloadDocument(progression, "progression");

/** Every setting, taking the first value given: the section's, the shared one, the default. */
export function resolveModifiers(
  defaults: Partial<ProgressionModifiers>,
  own: Partial<ProgressionModifiers> = {},
): ProgressionModifiers {
  return { ...DEFAULT_MODIFIERS, ...defaults, ...own };
}
