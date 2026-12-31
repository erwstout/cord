// Plain-language help. Written for someone who is new to chords: one idea per
// entry, no term used before it is explained.

export type Term = { name: string; text: string };

/** Terms with a "?" beside them in the progression settings. */
export const settingTerms = {
  tempo: { name: "tempo", text: "Tempo is the speed of the song, in beats per minute (bpm). 60 is one beat a second. 120 is twice as fast." },
  timeSignature: { name: "time signature", text: "A time signature is how you count the beat. The top number is how many counts are in each bar before you start again at one. 4/4 counts 1-2-3-4 and is the most common. 3/4 counts 1-2-3, like a waltz." },
  beatsPerChord: { name: "beats per chord", text: "How many beats you stay on a chord before moving to the next one. Fewer beats means quicker changes." },
  capo: { name: "capo", text: "A capo is a clamp that presses down every string at one fret, so everything sounds higher. The number is the fret it goes on. With a capo on 2, a C shape sounds like a D." },
  intensity: { name: "intensity", text: "Intensity is how hard you play. Try a quiet verse and a loud chorus." },
  strumming: { name: "strumming", text: "Strumming is how your picking hand plays the chord. “All at once” brushes across the strings so the notes ring together. “One by one” picks each string in turn, which is called an arpeggio." },
  majorMinor: { name: "major or minor", text: "Major usually sounds bright or happy. Minor usually sounds dark or sad. One note, the third, makes the difference." },
  sus: { name: "sus chords", text: "Sus is short for suspended. A sus chord leaves out the note that makes it major or minor, so it sounds unfinished. To resolve it is to move to a chord that sounds settled, such as Asus4 to A." },
  inversion: { name: "inversion", text: "An inversion is the same chord with a different note at the bottom. A C chord is C, E and G. Root puts C lowest, first puts E lowest (C/E), and second puts G lowest (C/G). It works on major, minor and 7th chords. Others, such as sus and power chords, stay as they are." },
  tension: { name: "tension", text: "Tension is how much the music feels like it is building. Rising builds up, falling winds down, flat stays level, and wave goes up and down." },
} satisfies Record<string, Term>;

/** Only inversion changes what is shown. The rest are saved for the player to read. */
export const SETTINGS_NOTE =
  "Inversion changes the chords and diagrams. The other settings are notes on how to play a section.";

export const helpSections: { page: string; note?: string; terms: Term[] }[] = [
  {
    page: "chords",
    terms: [
      { name: "chord", text: "A chord is a few notes played together. Its letter is the root, the note it is built on." },
      { name: "chord diagram", text: "The diagram is the guitar neck standing up. Lines going down are strings, with the thickest string on the left. Lines going across are frets. Dots show where to press. O means play the string open, and X means don't play it." },
      { name: "finger numbers", text: "The numbers in the dots are fingers: 1 is index, 2 is middle, 3 is ring and 4 is pinky." },
      { name: "barre", text: "A thick bar across the strings is a barre. Lay one finger flat to press them all." },
      { name: "open and fret positions", text: "The same chord can be played in several places. “Open” is near the end of the neck and uses unpressed strings. “Fret 5” means the lowest fret you press is the 5th, and “5fr” on a diagram means its top row is the 5th fret." },
      { name: "major and minor", text: settingTerms.majorMinor.text },
      { name: "sus", text: settingTerms.sus.text },
      { name: "7th, 6th and 9th", text: "A basic chord with an extra note added for color. A 7th such as G7 wants to move on to another chord. A major 7th sounds soft and dreamy." },
      { name: "power chord", text: "A power chord, such as A5, has only two different notes. It is neither major nor minor, and it stays clear with distortion." },
      { name: "dim and aug", text: "Diminished (dim) sounds tense and squeezed. Augmented (aug) sounds stretched and uneasy. Both are often used to pass between other chords." },
      { name: "slash chord", text: "The letter after the slash is the lowest note. C/G is a C chord with G at the bottom." },
      { name: "drop D", text: "Drop D is a tuning. The thickest string goes down from E to D for a heavier sound. Retune before using these shapes." },
    ],
  },
  {
    page: "songs",
    terms: [
      { name: "section", text: "A section is one part of a song, such as the intro, verse or chorus. Tap a chord in it to see how to play it." },
      { name: "edit", text: "Edit lets you add, remove and rename things, and drag sections into order." },
      { name: "file", text: "Your song saves in this browser. Use file to export a copy or import one." },
    ],
  },
  {
    page: "progressions",
    note: SETTINGS_NOTE,
    terms: [
      { name: "progression", text: "A progression is a series of chords played in order." },
      { name: "vibe", text: "The vibe is the style of music. It decides which chord patterns you get and sets a usual tempo." },
      { name: "key", text: "The key is the home note. The other chords are chosen around it." },
      { name: "generate", text: "Generate picks chords for a section from your vibe and key. Regenerate replaces them with a new pick." },
      ...Object.values(settingTerms),
    ],
  },
];
