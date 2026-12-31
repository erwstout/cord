import { chords } from "./chords";
import {
  downloadDocument,
  isRecord,
  loadDocument,
  newId,
  parseSections,
  saveDocument,
  type Section,
} from "./documents";

export { newId };

export type SongBlock = Section;

export type SongCollection = {
  version: 1;
  title: string;
  blocks: SongBlock[];
};

const STORAGE_KEY = "cord.song.v1";

export function emptySong(): SongCollection {
  return {
    version: 1,
    title: "Untitled song",
    blocks: ["Intro", "Verse", "Chorus"].map((label) => ({ id: newId(), label, chordIds: [] })),
  };
}

export function validateCollection(value: unknown): SongCollection | null {
  if (!isRecord(value) || value.version !== 1 || typeof value.title !== "string") return null;
  const blocks = parseSections(value.blocks, (section) => section);
  return blocks && { version: 1, title: value.title, blocks };
}

export const loadSong = (): SongCollection =>
  loadDocument(STORAGE_KEY, validateCollection) ?? emptySong();

export const saveSong = (song: SongCollection): void => saveDocument(STORAGE_KEY, song);

export const exportSong = (song: SongCollection): void => downloadDocument(song, "song");

export function chordNameById(id: string): string {
  return chords.find((c) => c.id === id)?.name ?? id;
}
