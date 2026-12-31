import { describe, expect, it } from "vitest";
import { fileName } from "./documents";
import { emptyProgression, resolveModifiers, validateCollection as validateProgression } from "./progressions";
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

describe("reading a progression", () => {
  it("keeps a valid progression as it is", () => {
    const valid = emptyProgression("industrial", 9);
    valid.blocks[0].modifiers = { capoPosition: 3, inversionMode: "first" };
    expect(validateProgression(JSON.parse(JSON.stringify(valid)))).toEqual(valid);
  });

  it("drops settings that make no sense and keeps the rest", () => {
    const { blocks, defaults, root } = validateProgression({
      version: 1, title: "x", vibe: "industrial", defaults: "zz", root: 40,
      blocks: [{ ...section("a"), modifiers: { tempo: "fast", capoPosition: 99, inversionMode: "banana", toString: 1, timeSignature: "3/4" } }],
    })!;
    expect(blocks[0].modifiers).toEqual({ timeSignature: "3/4" });
    expect([defaults, root]).toEqual([{}, 0]);
  });

  it("rejects an unknown vibe", () => {
    expect(validateProgression({ ...emptyProgression("industrial"), vibe: "polka" })).toBeNull();
  });
});

it("prefers a section's setting, then the shared one, then the default", () => {
  const m = resolveModifiers({ tempo: 60, capoPosition: 2 }, { tempo: 80 });
  expect([m.tempo, m.capoPosition, m.timeSignature]).toEqual([80, 2, "4/4"]);
});
