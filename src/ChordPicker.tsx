import { Box, Button, Dialog, Stack, Typography } from "@buschschwick/uac-ui";
import { BrowserResults, BrowserRoots, BrowserSearch } from "./ChordBrowser";
import { useChordBrowser } from "./useChordBrowser";
import { chordNameById } from "./songs";
import { TAP } from "./ui";

type Props = {
  /** Section being filled, and what it holds so far. */
  label: string;
  chordIds: string[];
  onPick: (chordId: string) => void;
  onUndo: () => void;
  onClose: () => void;
};

/** Same root → chords browser as the chords page. Stays open to add several. */
export default function ChordPicker({ label, chordIds, onPick, onUndo, onClose }: Props) {
  const browser = useChordBrowser();
  const name = label.trim() || "section";
  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label={`Add chords to ${name}`}
      sx={{
        "& .MuiDialog-paper": {
          p: 0,
          height: { xs: "100dvh", sm: "80vh" },
          maxHeight: { xs: "none", sm: "80vh" },
          width: { xs: "100%" },
          m: { xs: 0, sm: 3 },
        },
      }}
    >
      <Box sx={{ p: 2, borderBottom: "2px solid #fff" }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }} noWrap>
              add to {name}
            </Typography>
            <Typography aria-live="polite" noWrap sx={{ fontSize: 18, fontWeight: 600, direction: "rtl", textAlign: "left" }}>
              {/* rtl keeps the latest chords visible when the line overflows */}
              <bdi dir="ltr">{chordIds.length ? chordIds.map(chordNameById).join("  ") : "tap a chord"}</bdi>
            </Typography>
          </Box>
          <Button onClick={onUndo} disabled={chordIds.length === 0} sx={{ minHeight: TAP }}>
            undo
          </Button>
          <Button variant="contained" onClick={onClose} sx={{ minHeight: TAP, px: 2 }}>
            done
          </Button>
        </Stack>
      </Box>
      <Stack spacing={1.5} sx={{ p: 2, pb: 1.5 }}>
        <BrowserSearch browser={browser} />
        <BrowserRoots browser={browser} />
      </Stack>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", px: 2, pt: "1px", pb: 2 }}>
        <BrowserResults browser={browser} onPick={(c) => onPick(c.id)} />
      </Box>
    </Dialog>
  );
}
