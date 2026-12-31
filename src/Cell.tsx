import type { ButtonHTMLAttributes } from "react";
import { Box, type BoxProps } from "@buschschwick/uac-ui";
import { cellSx } from "./ui";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color" | "type"> & {
  /** Inverts the cell and marks it pressed. Leave out for a plain button. */
  selected?: boolean;
  sx?: Extract<BoxProps["sx"], { [key: string]: unknown }>;
};

/** A square, borderless button: the tappable unit of every grid in the app. */
export default function Cell({ selected, sx, ...props }: Props) {
  return (
    <Box
      component="button"
      type="button"
      aria-pressed={selected}
      sx={{ ...cellSx(selected ?? false), ...sx }}
      {...props}
    />
  );
}
