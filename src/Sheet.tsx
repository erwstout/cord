import { useRef, useState, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Box,
  Button,
  Input,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@buschschwick/uac-ui";
import SectionRow from "./SectionRow";
import type { Chord } from "./chords";
import { newId, type Section } from "./documents";
import { TAP } from "./ui";

type Doc<S extends Section> = { title: string; blocks: S[] };

type Props<S extends Section, D extends Doc<S>> = {
  noun: string;
  doc: D;
  onChange: (doc: D) => void;
  newSection: () => S;
  validate: (value: unknown) => D | null;
  onExport: () => void;
  onReset: () => void;
  gutter?: boolean;
  sectionAction?: (section: S) => ReactNode;
  sectionNote?: (section: S, editing: boolean) => ReactNode;
  /** Swaps in the version of a section's chord to show, such as an inversion. */
  sectionVoice?: (section: S, chord: Chord) => Chord;
};

/**
 * A titled list of sections, read first and edited second: "edit" reveals the
 * move, rename, copy and delete controls, and file actions sit in a menu.
 */
export default function Sheet<S extends Section, D extends Doc<S>>({
  noun,
  doc,
  onChange,
  newSection,
  validate,
  onExport,
  onReset,
  gutter = false,
  sectionAction,
  sectionNote,
  sectionVoice,
}: Props<S, D>) {
  const [editing, setEditing] = useState(false);
  const [diagrams, setDiagrams] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const setBlocks = (blocks: S[]) => onChange({ ...doc, blocks });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = doc.blocks.findIndex((b) => b.id === active.id);
    const to = doc.blocks.findIndex((b) => b.id === over.id);
    if (from !== -1 && to !== -1) setBlocks(arrayMove(doc.blocks, from, to));
  };

  const duplicate = (i: number) => {
    const source = doc.blocks[i];
    const copy = { ...source, id: newId(), label: `${source.label} copy`.trim(), chordIds: [...source.chordIds] };
    setBlocks([...doc.blocks.slice(0, i + 1), copy, ...doc.blocks.slice(i + 1)]);
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const next = validate(JSON.parse(await file.text()));
      if (next) onChange(next);
      else setImportError(`That file isn't a cord ${noun}.`);
    } catch {
      setImportError("Couldn't read that file.");
    }
  };

  const fromMenu = (action: () => void) => () => {
    setMenuAnchor(null);
    setImportError(null);
    action();
  };

  const tall = { minHeight: TAP, px: 1.5, fontSize: 13 } as const;

  return (
    <Box sx={{ minWidth: 0 }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          columnGap: 1,
          rowGap: 1,
          mb: 2.5,
        }}
      >
        <Box sx={{ flex: { xs: "1 1 100%", sm: gutter ? "1 1 0" : "1 1 100%" }, minWidth: 0 }}>
          {editing ? (
            <Input
              fullWidth
              value={doc.title}
              onChange={(e) => onChange({ ...doc, title: e.target.value })}
              placeholder={`${noun} title`}
              inputProps={{ "aria-label": `${noun} title` }}
              sx={{ "& input": { fontSize: 20, fontWeight: 600, height: TAP, boxSizing: "border-box" } }}
            />
          ) : (
            <Typography
              component="h1"
              sx={{ fontSize: { xs: 24, sm: 28 }, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em", overflowWrap: "anywhere" }}
            >
              {doc.title || `Untitled ${noun}`}
            </Typography>
          )}
        </Box>
        <Button aria-pressed={diagrams} variant={diagrams ? "contained" : "outlined"} onClick={() => setDiagrams(!diagrams)} sx={tall}>
          diagrams
        </Button>
        <Button aria-pressed={editing} variant={editing ? "contained" : "outlined"} onClick={() => setEditing(!editing)} sx={tall}>
          {editing ? "done" : "edit"}
        </Button>
        <Button
          aria-haspopup="menu"
          onClick={(e) => setMenuAnchor(e.currentTarget)}
          sx={{ ...tall, ml: { xs: "auto", sm: gutter ? 0 : "auto" } }}
        >
          file
        </Button>
        <Menu anchorEl={menuAnchor} open={menuAnchor != null} onClose={() => setMenuAnchor(null)}>
          <MenuItem onClick={fromMenu(onExport)} sx={{ minHeight: TAP }}>export {noun}</MenuItem>
          <MenuItem onClick={fromMenu(() => fileRef.current?.click())} sx={{ minHeight: TAP }}>import {noun}</MenuItem>
          <MenuItem
            onClick={fromMenu(() => {
              if (window.confirm(`Clear this ${noun}? Export first if you want to keep it.`)) onReset();
            })}
            sx={{ minHeight: TAP }}
          >
            new {noun}
          </MenuItem>
        </Menu>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
      </Box>

      {importError && (
        <Typography role="alert" sx={{ mb: 2, p: 1.5, fontSize: 14, color: "error.main", border: 1 }}>
          {importError}
        </Typography>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <Stack spacing={3}>
            {doc.blocks.map((b, i) => (
              <SectionRow
                key={b.id}
                section={b}
                diagrams={diagrams}
                editing={editing}
                gutter={gutter}
                action={sectionAction?.(b)}
                note={sectionNote?.(b, editing)}
                voice={sectionVoice && ((chord) => sectionVoice(b, chord))}
                onChange={(next) => setBlocks(doc.blocks.map((x) => (x.id === b.id ? next : x)))}
                onDuplicate={() => duplicate(i)}
                onDelete={() => setBlocks(doc.blocks.filter((x) => x.id !== b.id))}
              />
            ))}
          </Stack>
        </SortableContext>
      </DndContext>

      {(editing || doc.blocks.length === 0) && (
        <Button fullWidth onClick={() => setBlocks([...doc.blocks, newSection()])} sx={{ mt: 3, minHeight: TAP }}>
          + add section
        </Button>
      )}
    </Box>
  );
}
