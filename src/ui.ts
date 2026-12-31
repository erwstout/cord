// Layout constants shared by every page.

/** Comfortable minimum height for anything you tap. */
export const TAP = 44;

/** Thin rules between cells. */
export const LINE = "rgba(255,255,255,0.3)";

/** Secondary text on black. */
export const MUTED = "rgba(255,255,255,0.7)";

/** Height of the phone tab bar, before the home-indicator inset. */
export const NAV_HEIGHT = 56;

/** Side pane + main pane, from iPad portrait up. One column on phones. */
export const TWO_PANE_SX = {
  display: "grid",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    sm: "minmax(0, 280px) minmax(0, 1fr)",
    md: "minmax(0, 340px) minmax(0, 1fr)",
  },
  columnGap: { sm: 3, md: 5 },
  rowGap: 2.5,
  alignItems: "start",
} as const;

/** Keeps the side pane in view while the main pane scrolls. */
export const STICKY_PANE_SX = {
  position: { sm: "sticky" },
  top: { sm: 80 },
  minWidth: 0,
} as const;

/** Cells that share single borders, like a ruled chart. */
export const RULED_GRID_SX = {
  display: "grid",
  gap: "1px",
  "& > *": { outline: "1px solid", outlineColor: LINE },
} as const;

/** Unstyled button base for cells; `selected` inverts to solid white. */
export const cellSx = (selected: boolean) =>
  ({
    appearance: "none",
    border: 0,
    m: 0,
    minWidth: 0,
    minHeight: TAP,
    font: "inherit",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    cursor: "pointer",
    bgcolor: selected ? "text.primary" : "background.default",
    color: selected ? "background.default" : "text.primary",
    "--diagram-bg": selected ? "#fff" : "#000",
    "@media (hover: hover)": {
      "&:hover:not(:disabled)": selected ? {} : { bgcolor: "rgba(255,255,255,0.12)" },
    },
    "&:focus-visible": { outline: "3px solid #fff", outlineOffset: 2, zIndex: 1 },
    "&:disabled": { color: "text.disabled", cursor: "default" },
  }) as const;
