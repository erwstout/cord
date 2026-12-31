import { useEffect, useState } from "react";
import { Box, Button, Modal, Stack, Typography } from "@buschschwick/uac-ui";
import Sheet from "./Sheet";
import RootGrid from "./RootGrid";
import ModifiersPanel from "./ProgressionModifiers";
import Cell from "./Cell";
import { invert } from "./inversions";
import {
  emptyProgression,
  exportProgression,
  generateProgression,
  loadProgression,
  newBlock,
  resolveModifiers,
  saveProgression,
  validateCollection,
  vibeLabels,
  vibeTempo,
  vibes,
  type ProgressionBlock,
  type ProgressionCollection,
  type ProgressionModifiers,
  type VibeType,
} from "./progressions";
import { RULED_GRID_SX, STICKY_PANE_SX, TAP, TWO_PANE_SX } from "./ui";

function summary(m: ProgressionModifiers): string {
  return [
    `${m.tempo} bpm`,
    m.timeSignature,
    m.capoPosition > 0 ? `capo ${m.capoPosition}` : "no capo",
    m.intensityLevel,
    ...(m.inversionMode === "root" ? [] : [`${m.inversionMode} inversion`]),
  ].join(" · ");
}

const labelSx = { fontSize: 14, fontWeight: 600, mb: 1 } as const;

/** Choose a vibe and a key, then generate chords into a section. */
export default function Progressions() {
  const [progression, setProgression] = useState(loadProgression);
  // "all" for the progression-wide settings, or a section id.
  const [settingsFor, setSettingsFor] = useState("all");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveProgression(progression);
  }, [progression]);

  const updateBlock = (id: string, patch: Partial<ProgressionBlock>) =>
    setProgression((p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));

  const generate = (id: string) =>
    updateBlock(id, { chordIds: generateProgression(progression.vibe, progression.root) });

  const openSettings = (target: string) => {
    setSettingsFor(target);
    setSettingsOpen(true);
  };

  // A new vibe brings its usual tempo but keeps the sections already written.
  const changeVibe = (vibe: VibeType) =>
    setProgression((p) => ({
      ...p,
      vibe,
      defaults: { ...p.defaults, tempo: vibeTempo[vibe] },
    }));

  const defaults = resolveModifiers(progression.defaults);
  const settingsBlock = progression.blocks.find((b) => b.id === settingsFor);

  return (
    <Box sx={TWO_PANE_SX}>
      <Stack spacing={2} sx={STICKY_PANE_SX}>
        <Box>
          <Typography component="h2" sx={labelSx}>vibe</Typography>
          <Box
            role="group"
            aria-label="Vibe"
            sx={{ ...RULED_GRID_SX, gridTemplateColumns: { xs: "repeat(6, minmax(0, 1fr))", sm: "minmax(0, 1fr)" } }}
          >
            {vibes.map((v, i) => (
              <Cell
                key={v}
                selected={v === progression.vibe}
                onClick={() => changeVibe(v)}
                sx={{
                  // Phone: three over two. iPad: a list with moods.
                  gridColumn: { xs: i < 3 ? "span 2" : "span 3", sm: "auto" },
                  px: { xs: 0.5, sm: 1.5 },
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: { xs: "center", sm: "space-between" },
                }}
              >
                {vibeLabels[v].genre}
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" }, fontSize: 12, opacity: 0.7 }}>
                  {vibeLabels[v].mood.toLowerCase()}
                </Box>
              </Cell>
            ))}
          </Box>
        </Box>
        <Box>
          <Typography component="h2" sx={labelSx}>key</Typography>
          <RootGrid value={progression.root} onChange={(root) => setProgression((p) => ({ ...p, root }))} />
        </Box>
        <Button
          onClick={() => openSettings("all")}
          sx={{ minHeight: TAP, justifyContent: "space-between", gap: 1, textAlign: "left" }}
        >
          <span>{summary(defaults)}</span>
          <Box component="span" sx={{ color: "text.primary" }}>change</Box>
        </Button>
      </Stack>

      <Sheet<ProgressionBlock, ProgressionCollection>
        noun="progression"
        doc={progression}
        onChange={setProgression}
        newSection={newBlock}
        validate={validateCollection}
        onExport={() => exportProgression(progression)}
        onReset={() => setProgression(emptyProgression(progression.vibe, progression.root))}
        sectionAction={(b) => (
          <Button variant="contained" onClick={() => generate(b.id)} sx={{ minHeight: TAP, px: 2, fontSize: 14 }}>
            {b.chordIds.length ? "regenerate" : "generate"}
          </Button>
        )}
        sectionVoice={(b, chord) => invert(chord, resolveModifiers(progression.defaults, b.modifiers).inversionMode)}
        sectionNote={(b, editing) => {
          const own = Object.keys(b.modifiers).length > 0;
          if (!own && !editing) return null;
          return (
            <Button
              variant="text"
              onClick={() => openSettings(b.id)}
              sx={{ minHeight: TAP, px: 0, textAlign: "left" }}
            >
              {own ? summary(resolveModifiers(progression.defaults, b.modifiers)) : "give this section its own settings"}
            </Button>
          );
        }}
      />

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={settingsBlock ? `${settingsBlock.label || "section"} settings` : "settings for every section"}
        maxWidth="sm"
        fullWidth
      >
        {settingsBlock ? (
          <ModifiersPanel
            modifiers={settingsBlock.modifiers}
            inherited={defaults}
            onChange={(modifiers) => updateBlock(settingsBlock.id, { modifiers })}
          />
        ) : (
          <ModifiersPanel
            modifiers={progression.defaults}
            onChange={(next) => setProgression((p) => ({ ...p, defaults: next }))}
          />
        )}
      </Modal>
    </Box>
  );
}
