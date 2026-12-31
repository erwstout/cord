import { useState, type ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box, IconButton, Input, Modal, Stack, Typography } from "@buschschwick/uac-ui";
import { findChord, type Chord } from "./chords";
import type { Section } from "./documents";
import Cell from "./Cell";
import ChordDetail from "./ChordDetail";
import ChordDiagram from "./ChordDiagram";
import ChordPicker from "./ChordPicker";
import { RULED_GRID_SX, TAP } from "./ui";

type Props<S extends Section> = {
  section: S;
  diagrams: boolean;
  editing: boolean;
  /** Put the label in a left gutter on wide screens, like a song sheet. */
  gutter: boolean;
  /** Always-visible controls beside the label. */
  action?: ReactNode;
  /** One quiet line under the label. */
  note?: ReactNode;
  /** Swaps in the version of a chord to show, such as an inversion. */
  voice?: (chord: Chord) => Chord;
  onChange: (section: S) => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

const iconSx = { width: TAP, height: TAP, fontSize: 20, lineHeight: 1 } as const;

export default function SectionRow<S extends Section>({
  section,
  diagrams,
  editing,
  gutter,
  action,
  note,
  voice = (chord) => chord,
  onChange,
  onDuplicate,
  onDelete,
}: Props<S>) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
    disabled: !editing,
  });
  const [picking, setPicking] = useState(false);
  // The chord stays while the window fades out, so it doesn't go blank.
  const [shown, setShown] = useState<Chord | null>(null);
  const [showing, setShowing] = useState(false);

  const show = (chord: Chord) => {
    setShown(chord);
    setShowing(true);
  };

  const setChords = (chordIds: string[]) => onChange({ ...section, chordIds });
  const wide = gutter && !editing;

  return (
    <Box
      ref={setNodeRef}
      component="section"
      aria-label={section.label || "Section"}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      sx={{
        borderTop: "2px solid #fff",
        pt: 1.5,
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: wide ? "140px minmax(0, 1fr)" : "minmax(0, 1fr)" },
        gap: 1.5,
        bgcolor: "background.default",
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minHeight: editing || action ? TAP : 0 }}>
          {editing ? (
            <>
              <IconButton
                {...attributes}
                {...listeners}
                aria-label={`Move ${section.label || "section"}`}
                sx={{ ...iconSx, ml: -1, touchAction: "none", cursor: "grab" }}
              >
                ↕
              </IconButton>
              <Input
                value={section.label}
                onChange={(e) => onChange({ ...section, label: e.target.value })}
                placeholder="section name"
                inputProps={{ "aria-label": "Section name" }}
                sx={{ flex: 1, minWidth: 0, "& input": { fontSize: 16, height: TAP, boxSizing: "border-box" } }}
              />
              <IconButton onClick={onDuplicate} aria-label={`Duplicate ${section.label || "section"}`} sx={iconSx}>
                ⧉
              </IconButton>
              <IconButton onClick={onDelete} aria-label={`Delete ${section.label || "section"}`} sx={{ ...iconSx, mr: -1 }}>
                ×
              </IconButton>
            </>
          ) : (
            <Typography component="h2" sx={{ flex: 1, fontSize: 16, fontWeight: 600, overflowWrap: "anywhere" }}>
              {section.label || "Section"}
            </Typography>
          )}
          {!editing && action}
        </Stack>
        {note}
      </Box>

      <Box
        sx={{
          ...RULED_GRID_SX,
          gridTemplateColumns: {
            xs: `repeat(${diagrams ? 3 : 4}, minmax(0, 1fr))`,
            sm: "repeat(4, minmax(0, 1fr))",
            md: `repeat(${gutter ? 6 : 4}, minmax(0, 1fr))`,
          },
        }}
      >
        {section.chordIds.map((id, i) => {
          const saved = findChord(id);
          const chord = saved && voice(saved);
          const name = chord?.name ?? id;
          return (
            <Cell
              key={`${id}-${i}`}
              disabled={!editing && !chord}
              aria-label={editing ? `Remove ${name}` : `Show ${name}`}
              onClick={() =>
                editing
                  ? setChords(section.chordIds.filter((_, j) => j !== i))
                  : chord && show(chord)
              }
              sx={{ position: "relative", minHeight: 64, p: 1 }}
            >
              <Box
                component="span"
                sx={{ display: "block", fontSize: name.length > 5 ? 15 : 22, fontWeight: 600, overflowWrap: "anywhere" }}
              >
                {name}
              </Box>
              {diagrams && chord && (
                <Box component="span" sx={{ display: "block", maxWidth: 130, mx: "auto" }}>
                  <ChordDiagram shape={chord.shape} size="100%" showFingers={false} />
                </Box>
              )}
              {editing && (
                <Box component="span" aria-hidden sx={{ position: "absolute", top: 2, right: 6, fontSize: 14, opacity: 0.7 }}>
                  ×
                </Box>
              )}
            </Cell>
          );
        })}
        {(editing || section.chordIds.length === 0) && (
          <Cell
            onClick={() => setPicking(true)}
            aria-label={`Add chords to ${section.label || "section"}`}
            sx={{
              minHeight: 64,
              fontSize: 14,
              gridColumn: section.chordIds.length === 0 ? "1 / -1" : undefined,
            }}
          >
            {section.chordIds.length === 0 ? "+ add chords" : "+"}
          </Cell>
        )}
      </Box>

      {picking && (
        <ChordPicker
          label={section.label}
          chordIds={section.chordIds}
          onPick={(id) => setChords([...section.chordIds, id])}
          onUndo={() => setChords(section.chordIds.slice(0, -1))}
          onClose={() => setPicking(false)}
        />
      )}
      <Modal open={showing} onClose={() => setShowing(false)} title="how to play" maxWidth="xs" fullWidth>
        {shown && <ChordDetail chord={shown} />}
      </Modal>
    </Box>
  );
}
