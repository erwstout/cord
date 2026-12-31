import { useId, useState, type ReactNode } from "react";
import { Box, Modal, Stack, Typography } from "@buschschwick/uac-ui";
import { helpSections, type Term } from "./glossary";
import { TAP, cellSx } from "./ui";

const textSx = { fontSize: 14, lineHeight: 1.5 } as const;

/**
 * A label with a "?" that opens its meaning underneath. Tap, not hover, so it
 * works on phones, and inline so it never covers the control it explains.
 */
export function HelpLabel({ term, children }: { term: Term; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Box sx={{ mb: 0.5 }}>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Typography sx={{ fontSize: 14 }}>{children}</Typography>
        <Box
          component="button"
          type="button"
          aria-label={`What is ${term.name}?`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          sx={{ ...cellSx(false), width: TAP, p: 0, display: "grid", placeItems: "center" }}
        >
          <Box
            component="span"
            aria-hidden
            sx={{
              width: 22,
              height: 22,
              lineHeight: "20px",
              fontSize: 13,
              border: "1px solid",
              bgcolor: open ? "text.primary" : "transparent",
              color: open ? "background.default" : "text.primary",
            }}
          >
            ?
          </Box>
        </Box>
      </Box>
      <Box id={id} role="status">
        {open && (
          <Typography sx={{ ...textSx, borderLeft: "2px solid #fff", pl: 1.5, mb: 1.5 }}>{term.text}</Typography>
        )}
      </Box>
    </Box>
  );
}

/** Every term in the app, starting with the page you are on. */
export function HelpModal({ page, open, onClose }: { page: string; open: boolean; onClose: () => void }) {
  const sections = [...helpSections].sort((a, b) => Number(b.page === page) - Number(a.page === page));
  return (
    <Modal open={open} onClose={onClose} title="what does it mean?" maxWidth="sm" fullWidth>
      <Stack spacing={4}>
        {sections.map((s) => (
          <Box key={s.page} component="section">
            <Typography component="h3" sx={{ fontSize: 20, fontWeight: 700, pb: 1, borderBottom: "2px solid #fff" }}>
              {s.page}
            </Typography>
            {s.note && <Typography sx={{ ...textSx, mt: 1.5 }}>{s.note}</Typography>}
            <Box component="dl" sx={{ m: 0 }}>
              {s.terms.map((t) => (
                <Box key={t.name} sx={{ py: 1.5, borderBottom: "1px solid rgba(255,255,255,0.3)" }}>
                  <Typography component="dt" sx={{ fontSize: 14, fontWeight: 700 }}>{t.name}</Typography>
                  <Typography component="dd" sx={{ ...textSx, m: 0, mt: 0.5 }}>{t.text}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Stack>
    </Modal>
  );
}
