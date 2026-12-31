import { Box, Input, Stack, Typography } from "@buschschwick/uac-ui";
import type { Chord, Tuning } from "./chords";
import type { ChordBrowserState } from "./useChordBrowser";
import Cell from "./Cell";
import ChordDiagram from "./ChordDiagram";
import RootGrid from "./RootGrid";
import { LINE, RULED_GRID_SX, TAP } from "./ui";

/** Search and tuning. Tuning is one or the other: a guitar is only in one. */
export function BrowserSearch({
  browser,
  onTuning,
}: {
  browser: ChordBrowserState;
  onTuning?: (root: number, tuning: Tuning) => void;
}) {
  const dropD = browser.tuning === "drop-d";
  return (
    <Stack direction="row" spacing={1}>
      <Input
        type="search"
        value={browser.query}
        onChange={(e) => browser.setQuery(e.target.value)}
        placeholder="search, e.g. sus4"
        inputProps={{ "aria-label": "Search chords" }}
        sx={{
          flex: 1,
          minWidth: 0,
          // 16px stops iOS from zooming the page on focus.
          "& input": { height: TAP, boxSizing: "border-box", fontSize: 16 },
        }}
      />
      <Cell
        selected={dropD}
        onClick={() => {
          const next: Tuning = dropD ? "standard" : "drop-d";
          onTuning?.(browser.setTuning(next), next);
        }}
        sx={{ border: `1px solid ${LINE}`, px: 1.5, fontSize: 13, whiteSpace: "nowrap" }}
      >
        drop D
      </Cell>
    </Stack>
  );
}

export function BrowserRoots({
  browser,
  onRoot,
}: {
  browser: ChordBrowserState;
  onRoot?: (root: number) => void;
}) {
  return (
    <RootGrid
      value={browser.searching ? null : browser.root}
      available={browser.available}
      onChange={(r) => {
        browser.setRoot(r);
        onRoot?.(r);
      }}
    />
  );
}

export function BrowserResults({
  browser,
  selectedId,
  onPick,
}: {
  browser: ChordBrowserState;
  selectedId?: string | null;
  onPick: (chord: Chord) => void;
}) {
  if (browser.results.length === 0) {
    return (
      <Typography variant="body1" sx={{ color: "text.secondary", py: 4, textAlign: "center" }}>
        no chords match.
      </Typography>
    );
  }
  return (
    <Box
      sx={{
        ...RULED_GRID_SX,
        gridTemplateColumns: {
          xs: "repeat(3, minmax(0, 1fr))",
          md: "repeat(4, minmax(0, 1fr))",
        },
      }}
    >
      {browser.results.map((c) => (
        <Cell
          key={c.id}
          selected={selectedId === undefined ? undefined : c.id === selectedId}
          aria-label={`${c.name}, ${c.category}`}
          onClick={() => onPick(c)}
          sx={{ p: 1, textAlign: "left" }}
        >
          <Box
            component="span"
            sx={{ display: "block", fontSize: 18, fontWeight: 600, lineHeight: 1.2, overflowWrap: "anywhere" }}
          >
            {c.name}
          </Box>
          <Box component="span" sx={{ display: "block", fontSize: 11, opacity: 0.7 }}>
            {c.category.toLowerCase()}
          </Box>
          <Box component="span" sx={{ display: "block", maxWidth: 120, mx: "auto", mt: 0.5 }}>
            <ChordDiagram shape={c.shape} size="100%" showFingers={false} />
          </Box>
        </Cell>
      ))}
    </Box>
  );
}
