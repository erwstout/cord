import { useEffect, useState } from "react";
import { Box, Button, Modal, Stack, Typography } from "@buschschwick/uac-ui";
import Sheet from "./Sheet";
import RootGrid from "./RootGrid";
import ModifiersPanel from "./ProgressionModifiers";
import { invert } from "./inversions";
import { ROOTS } from "./roots";
import {
  emptyProgression,
  exportProgression,
  generateProgression,
  getBlockModifiers,
  loadProgression,
  newId,
  saveProgression,
  validateCollection,
  vibeLabels,
  type ProgressionBlock,
  type ProgressionCollection,
  type ProgressionModifiers,
  type VibeType,
} from "./progressions";
import { RULED_GRID_SX, STICKY_PANE_SX, TAP, TWO_PANE_SX, cellSx } from "./ui";

const vibes = Object.keys(vibeLabels) as VibeType[];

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
  const [progression, setProgression] = useState(
    () => loadProgression() ?? emptyProgression("post-rock"),
  );
  const [root, setRoot] = useState(0);
  // "all" for the progression-wide settings, or a section id.
  const [settingsFor, setSettingsFor] = useState<string | null>(null);

  useEffect(() => {
    saveProgression(progression);
  }, [progression]);

  const updateBlock = (id: string, patch: Partial<ProgressionBlock>) =>
    setProgression((p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));

  const generate = (id: string) => {
    const chordIds = generateProgression(progression.vibe, ROOTS[root].sharp);
    if (chordIds.length > 0) updateBlock(id, { chordIds });
  };

  // A new vibe brings its usual tempo but keeps the sections already written.
  const changeVibe = (vibe: VibeType) =>
    setProgression((p) => ({
      ...p,
      vibe,
      defaults: { ...p.defaults, tempo: emptyProgression(vibe).defaults.tempo },
    }));

  const defaults = getBlockModifiers({ id: "", label: "", chordIds: [], modifiers: {} }, progression.defaults);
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
              <Box
                key={v}
                component="button"
                type="button"
                aria-pressed={v === progression.vibe}
                onClick={() => changeVibe(v)}
                sx={{
                  ...cellSx(v === progression.vibe),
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
              </Box>
            ))}
          </Box>
        </Box>
        <Box>
          <Typography component="h2" sx={labelSx}>key</Typography>
          <RootGrid value={root} onChange={setRoot} />
        </Box>
        <Button
          onClick={() => setSettingsFor("all")}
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
        newSection={() => ({ id: newId(), label: "Section", chordIds: [], modifiers: {} })}
        validate={validateCollection}
        onExport={() => exportProgression(progression)}
        onReset={() => setProgression(emptyProgression(progression.vibe))}
        sectionAction={(b) => (
          <Button variant="contained" onClick={() => generate(b.id)} sx={{ minHeight: TAP, px: 2, fontSize: 14 }}>
            {b.chordIds.length ? "regenerate" : "generate"}
          </Button>
        )}
        sectionVoice={(b, chord) => invert(chord, getBlockModifiers(b, progression.defaults).inversionMode)}
        sectionNote={(b, editing) => {
          const own = Object.keys(b.modifiers).length > 0;
          if (!own && !editing) return null;
          return (
            <Button
              variant="text"
              onClick={() => setSettingsFor(b.id)}
              sx={{ minHeight: TAP, px: 0, textAlign: "left" }}
            >
              {own ? summary(getBlockModifiers(b, progression.defaults)) : "give this section its own settings"}
            </Button>
          );
        }}
      />

      <Modal
        open={settingsFor === "all" || settingsBlock != null}
        onClose={() => setSettingsFor(null)}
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
