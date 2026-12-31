import { Box, Button, Divider, SectionLabel, Typography } from "@buschschwick/uac-ui";
import { tuningLabels, type Chord, type SlashInfo } from "./chords";

type Props = {
  chord: Chord;
  slash: SlashInfo;
  onSelect: (chordId: string) => void;
};

// Plain-language explanation of a slash chord, for someone new to them.
export default function SlashChordNote({ chord, slash, onSelect }: Props) {
  const { chordName, chordId, chordNotes, bass } = slash;
  const notes = `${chordNotes.slice(0, -1).join(", ")} and ${chordNotes[chordNotes.length - 1]}`;

  const bassString = chord.shape.strings.findIndex((f) => f >= 0);
  const fret = chord.shape.strings[bassString];
  const where = `${fret === 0 ? "open" : `fret ${fret} on the`} ${tuningLabels.standard[bassString]} string`;

  return (
    <Box sx={{ mt: 4 }}>
      <Divider sx={{ mb: 3 }} />
      <SectionLabel sx={{ mb: 1.5, display: "block" }}>what the slash means</SectionLabel>
      <Typography variant="body2">
        Say “{chordName} over {bass}”. Play a {chordName} chord with {bass} as the lowest note ({where}).
      </Typography>
      <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
        {chordName} is made of {notes}.{" "}
        {chordNotes.includes(bass)
          ? `${bass} is already one of them, so only the order changes. That is called an inversion.`
          : `${bass} is not one of them, so it adds a new color. It often links two chords with a moving bass line.`}
      </Typography>
      <Button variant="outlined" onClick={() => onSelect(chordId)} sx={{ mt: 1.5 }}>
        compare with {chordName}
      </Button>
    </Box>
  );
}
