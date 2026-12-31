import { useMemo, useState } from "react";
import { Box, Typography } from "@buschschwick/uac-ui";
import { chords, tuningLabels, type Chord, type ChordShape } from "./chords";
import { getVariations } from "./chordVariations";
import ChordDiagram from "./ChordDiagram";
import SlashChordNote from "./SlashChordNote";
import { RULED_GRID_SX, cellSx } from "./ui";

type Props = {
  chord: Chord;
  /** Shows "goes well with" chords when given. */
  onSelect?: (chord: Chord) => void;
};

function lowestFret(shape: ChordShape): number {
  const fretted = shape.strings.filter((f) => f > 0);
  return fretted.length ? Math.min(...fretted) : 0;
}

function positionName(shape: ChordShape): string {
  const lowest = lowestFret(shape);
  // An open string only makes it an "open" chord down by the nut.
  const open = lowest === 0 || (shape.strings.includes(0) && lowest <= 3);
  return open ? "open" : `fret ${lowest}`;
}

/** One chord, big: its name, how to finger it, and where else it can be played. */
export default function ChordDetail(props: Props) {
  // Remount per chord so the position always starts at the main shape.
  return <Detail key={props.chord.id} {...props} />;
}

function Detail({ chord, onSelect }: Props) {
  const [position, setPosition] = useState(0);
  const shapes = useMemo(
    () => [
      chord.shape,
      ...getVariations(chord)
        .map((v) => v.shape)
        .sort((a, b) => lowestFret(a) - lowestFret(b)),
    ],
    [chord],
  );
  const next = (chord.next ?? [])
    .map((id) => chords.find((c) => c.id === id))
    .filter((c): c is Chord => Boolean(c));
  const small = { fontSize: 12, color: "rgba(255,255,255,0.7)" } as const;

  return (
    <Box
      component="section"
      aria-label={`${chord.name} chord`}
      sx={{
        display: "grid",
        // Phone: diagram beside the name, so the chord list stays on screen.
        gridTemplateColumns: { xs: "minmax(0, 11fr) minmax(0, 9fr)", sm: "minmax(0, 1fr)" },
        columnGap: 2,
        rowGap: { xs: 1, sm: 2 },
      }}
    >
      <Box sx={{ order: { xs: 1, sm: 2 }, ml: { xs: -1, sm: 0 } }}>
        <ChordDiagram shape={shapes[position]} size="100%" label={`${chord.name}, ${positionName(shapes[position])}`} />
      </Box>

      <Box sx={{ order: { xs: 2, sm: 1 }, minWidth: 0 }}>
        <Typography
          component="h2"
          aria-live="polite"
          sx={{
            fontSize: chord.name.length > 5 ? { xs: 28, sm: 48 } : { xs: 44, sm: 72 },
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.04em",
            overflowWrap: "anywhere",
          }}
        >
          {chord.name}
        </Typography>
        <Typography sx={{ ...small, mt: 0.75 }}>
          {chord.slash
            ? `${chord.slash.chordName} with ${chord.slash.bass} as the lowest note`
            : chord.long || chord.category.toLowerCase()}
        </Typography>
        {chord.alias && <Typography sx={small}>also called {chord.alias}</Typography>}
        {chord.tuning === "drop-d" && (
          <Typography sx={small}>tune to {tuningLabels["drop-d"].map((l) => l.split(" ").pop()).join(" ")}</Typography>
        )}

        {shapes.length > 1 && (
          <Box
            role="group"
            aria-label="Position on the neck"
            sx={{
              ...RULED_GRID_SX,
              mt: 1.5,
              gridTemplateColumns: { xs: "1fr", sm: `repeat(${Math.min(shapes.length, 3)}, minmax(0, 1fr))` },
            }}
          >
            {shapes.map((s, i) => (
              <Box
                key={i}
                component="button"
                type="button"
                aria-pressed={i === position}
                onClick={() => setPosition(i)}
                sx={{ ...cellSx(i === position), minHeight: { xs: 36, sm: 44 }, fontSize: 13 }}
              >
                {positionName(s)}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {chord.slash && (
        <Box sx={{ order: 3, gridColumn: "1 / -1" }}>
          <SlashChordNote slash={chord.slash} onSelect={onSelect} />
        </Box>
      )}

      {onSelect && next.length > 0 && (
        <Box sx={{ order: 4, gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography sx={{ ...small, flexShrink: 0 }}>try next</Typography>
          <Box
            sx={{ ...RULED_GRID_SX, flex: 1, gridTemplateColumns: `repeat(${Math.min(next.length, 4)}, minmax(0, 1fr))` }}
          >
            {next.map((c) => (
              <Box
                key={c.id}
                component="button"
                type="button"
                onClick={() => onSelect(c)}
                sx={{ ...cellSx(false), px: 0.5, fontSize: 14 }}
              >
                {c.name}
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
