import { Box } from "@buschschwick/uac-ui";
import Cell from "./Cell";
import { ROOTS } from "./theory";
import { RULED_GRID_SX } from "./ui";

type Props = {
  value: number | null;
  onChange: (root: number) => void;
  /** Roots with nothing to show are dimmed. Defaults to all available. */
  available?: Set<number>;
};

export default function RootGrid({ value, onChange, available }: Props) {
  return (
    <Box
      role="group"
      aria-label="Root note"
      sx={{ ...RULED_GRID_SX, gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}
    >
      {ROOTS.map((r, i) => (
        <Cell
          key={r.sharp}
          selected={value === i}
          aria-label={"flat" in r ? `${r.sharp} or ${r.flat}` : r.sharp}
          disabled={available ? !available.has(i) : false}
          onClick={() => onChange(i)}
          sx={{ px: 0, py: 0, lineHeight: 1.15, fontSize: 16, fontWeight: 600 }}
        >
          {r.sharp}
          {"flat" in r && (
            <Box component="span" sx={{ display: "block", fontSize: 11, fontWeight: 400, opacity: 0.7 }}>
              {r.flat}
            </Box>
          )}
        </Cell>
      ))}
    </Box>
  );
}
