import { useRef, useState } from "react";
import { Box, Stack } from "@buschschwick/uac-ui";
import { chords, type Chord } from "./chords";
import ChordDetail from "./ChordDetail";
import { BrowserResults, BrowserRoots, BrowserSearch } from "./ChordBrowser";
import { suffixOf } from "./roots";
import { useChordBrowser } from "./useChordBrowser";
import { STICKY_PANE_SX, TWO_PANE_SX } from "./ui";

/**
 * Pick a root, see every chord built on it. The selected chord is always on
 * the page: under the roots on phones, in the side pane from iPad up.
 */
export default function Chords() {
  const browser = useChordBrowser();
  const [selected, setSelected] = useState<Chord>(() => browser.results[0] ?? chords[0]);
  const topRef = useRef<HTMLDivElement>(null);

  // Changing root keeps the kind of chord: Asus4 → B gives Bsus4.
  const follow = (candidates: Chord[]) => {
    const match =
      candidates.find((c) => suffixOf(c) === suffixOf(selected)) ??
      candidates.find((c) => c.category === selected.category) ??
      candidates[0];
    if (match) setSelected(match);
  };

  const select = (c: Chord) => {
    browser.reveal(c); // a search hit may belong to another root
    setSelected(c);
    // On phones the detail sits above the list and may be scrolled away.
    if (topRef.current && topRef.current.getBoundingClientRect().top < 0) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      topRef.current.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    }
  };

  return (
    <Box
      sx={{
        ...TWO_PANE_SX,
        gridTemplateAreas: {
          xs: '"controls" "detail" "results"',
          sm: '"detail controls" "detail results"',
        },
        gridTemplateRows: { sm: "auto 1fr" },
      }}
    >
      <Stack spacing={1.5} sx={{ gridArea: "controls", minWidth: 0 }}>
        <BrowserSearch browser={browser} onTuning={(r, t) => follow(browser.chordsForRoot(r, t))} />
        <BrowserRoots browser={browser} onRoot={(r) => follow(browser.chordsForRoot(r))} />
      </Stack>
      <Box ref={topRef} sx={{ gridArea: "detail", ...STICKY_PANE_SX, scrollMarginTop: 12 }}>
        <ChordDetail
          chord={selected}
          onSelect={(c) => {
            browser.setQuery("");
            browser.reveal(c);
            setSelected(c);
          }}
        />
      </Box>
      <Box sx={{ gridArea: "results", minWidth: 0 }}>
        <BrowserResults browser={browser} selectedId={selected.id} onPick={select} />
      </Box>
    </Box>
  );
}
