import { describe, expect, it } from "vitest";
import { fileName } from "./documents";
import { validateCollection } from "./songs";

const section = (id: string) => ({ id, label: "Verse", chordIds: ["c-major"] });
const song = (blocks: unknown) => ({ version: 1, title: "Song", blocks });

describe("reading a song", () => {
  it("keeps a valid song as it is", () => {
    const valid = song([section("a"), section("b")]);
    expect(validateCollection(valid)).toEqual(valid);
  });

  it("gives sections that share an id their own", () => {
    const ids = validateCollection(song([section("a"), section("a")]))!.blocks.map((b) => b.id);
    expect(ids[0]).toBe("a");
    expect(new Set(ids).size).toBe(2);
  });

  it.each([null, [], "x", { version: 2, title: "Song", blocks: [] }, song("x"), song([null]), song([{ ...section("a"), chordIds: [1] }])])(
    "rejects %j",
    (value) => expect(validateCollection(value)).toBeNull(),
  );
});

it.each([
  ["My Song!", "my-song.cord.json"],
  ["  ", "song.cord.json"],
  ["!!!", "song.cord.json"],
  ["Über café", "über-café.cord.json"],
])("names the file for %j %s", (title, expected) => expect(fileName(title, "song")).toBe(expected));
