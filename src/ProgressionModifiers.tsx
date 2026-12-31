import type { ReactNode } from "react";
import { Box, Button, Slider, Stack, Typography } from "@buschschwick/uac-ui";
import type { ProgressionModifiers } from "./progressions";
import { RULED_GRID_SX, TAP, cellSx } from "./ui";

type Props = {
  modifiers: Partial<ProgressionModifiers>;
  /** Progression-wide values a section falls back to. */
  inherited?: ProgressionModifiers;
  onChange: (modifiers: Partial<ProgressionModifiers>) => void;
};

const FALLBACK: ProgressionModifiers = {
  repetitionCount: 2,
  capoPosition: 0,
  susResolution: "major",
  intensityLevel: "medium",
  relativeKey: "minor",
  tempo: 100,
  timeSignature: "4/4",
  inversionMode: "root",
  arpeggiation: "block",
  tensionCurve: "ascending",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box role="group" aria-label={label}>
      <Typography sx={{ fontSize: 14, mb: 0.75 }}>{label}</Typography>
      {children}
    </Box>
  );
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = String,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => string;
}) {
  return (
    <Field label={label}>
      <Box sx={{ ...RULED_GRID_SX, gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <Box
            key={o}
            component="button"
            type="button"
            aria-pressed={o === value}
            onClick={() => onChange(o)}
            sx={{ ...cellSx(o === value), px: 0.25, fontSize: { xs: 12, sm: 14 } }}
          >
            {format(o)}
          </Box>
        ))}
      </Box>
    </Field>
  );
}

export default function ModifiersPanel({ modifiers, inherited = FALLBACK, onChange }: Props) {
  const m = { ...inherited, ...modifiers };
  const set =
    <K extends keyof ProgressionModifiers>(key: K) =>
    (value: ProgressionModifiers[K]) =>
      onChange({ ...modifiers, [key]: value });

  return (
    <Stack spacing={2}>
      <Field label={`tempo: ${m.tempo} bpm`}>
        <Box sx={{ px: 1, minHeight: TAP, display: "flex", alignItems: "center" }}>
          <Slider
            aria-label="Tempo"
            value={m.tempo}
            onChange={(_, v) => set("tempo")(v as number)}
            min={40}
            max={180}
            step={5}
            sx={{ "& .MuiSlider-thumb": { width: 20, height: 20 } }}
          />
        </Box>
      </Field>
      <Choice label="time signature" options={["4/4", "3/4", "6/8", "5/4", "7/4"] as const} value={m.timeSignature} onChange={set("timeSignature")} />
      <Choice label="beats per chord" options={[1, 2, 4, 8] as const} value={m.repetitionCount} onChange={set("repetitionCount")} />
      <Choice label="capo" options={[0, 2, 3, 5, 7, 9, 12] as const} value={m.capoPosition} onChange={set("capoPosition")} format={(v) => (v === 0 ? "none" : String(v))} />
      <Choice label="intensity" options={["quiet", "medium", "loud"] as const} value={m.intensityLevel} onChange={set("intensityLevel")} />
      <Choice label="strumming" options={["block", "arpeggio"] as const} value={m.arpeggiation} onChange={set("arpeggiation")} format={(v) => (v === "block" ? "all at once" : "one by one")} />
      <Choice label="major or minor" options={["major", "minor"] as const} value={m.relativeKey} onChange={set("relativeKey")} />
      <Choice label="sus chords resolve to" options={["major", "minor", "none"] as const} value={m.susResolution} onChange={set("susResolution")} />
      <Choice label="inversion" options={["root", "first", "second"] as const} value={m.inversionMode} onChange={set("inversionMode")} />
      <Choice label="tension" options={["ascending", "descending", "plateau", "wave"] as const} value={m.tensionCurve} onChange={set("tensionCurve")} format={(v) => ({ ascending: "rising", descending: "falling", plateau: "flat", wave: "wave" })[v]} />
      {inherited !== FALLBACK && Object.keys(modifiers).length > 0 && (
        <Button onClick={() => onChange({})} sx={{ minHeight: TAP }}>
          use the shared settings
        </Button>
      )}
    </Stack>
  );
}
