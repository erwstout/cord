import { Button, Typography } from "@buschschwick/uac-ui";
import { chords, type Chord, type SlashInfo } from "./chords";
import { TAP } from "./ui";

type Props = {
  slash: SlashInfo;
  /** Adds a button that jumps to the plain chord when given. */
  onSelect?: (chord: Chord) => void;
};

// Plain-language explanation of a slash chord, for someone new to them.
export default function SlashChordNote({ slash, onSelect }: Props) {
  const { chordName, chordId, chordNotes, bass } = slash;
  const notes = `${chordNotes.slice(0, -1).join(", ")} and ${chordNotes[chordNotes.length - 1]}`;
  const plain = chords.find((c) => c.id === chordId);

  return (
    <>
      <Typography sx={{ fontSize: 13, lineHeight: 1.5 }}>
        Say “{chordName} over {bass}”. {chordName} is made of {notes}.{" "}
        {chordNotes.includes(bass)
          ? `${bass} is already one of them, so only the order changes.`
          : `${bass} is an extra note, often used to link two chords.`}
      </Typography>
      {onSelect && plain && (
        <Button fullWidth onClick={() => onSelect(plain)} sx={{ mt: 1, minHeight: TAP }}>
          compare with {chordName}
        </Button>
      )}
    </>
  );
}
