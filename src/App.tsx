import { useState } from "react";
import { Box, Typography } from "@buschschwick/uac-ui";
import Chords from "./Chords";
import Songs from "./Songs";
import Progressions from "./Progressions";
import { HelpModal } from "./Help";
import { NAV_HEIGHT, cellSx } from "./ui";

const pages = ["chords", "songs", "progressions"] as const;
type Page = (typeof pages)[number];

const SHELL_SX = { width: "100%", maxWidth: 1180, mx: "auto", px: { xs: 2, sm: 3 } } as const;
const INSET = "env(safe-area-inset-bottom, 0px)";

export default function App() {
  const [page, setPage] = useState<Page>("chords");
  const [helpOpen, setHelpOpen] = useState(false);

  const go = (p: Page) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default", color: "text.primary" }}>
      {/* Phone: tabs at the bottom, under the thumb. iPad up: one bar on top. */}
      <Box
        component="header"
        sx={{
          position: "fixed",
          zIndex: 10,
          left: 0,
          right: 0,
          top: { xs: "auto", sm: 0 },
          bottom: { xs: 0, sm: "auto" },
          bgcolor: "background.default",
          borderTop: { xs: "2px solid #fff", sm: 0 },
          borderBottom: { xs: 0, sm: "2px solid #fff" },
          pb: { xs: INSET, sm: 0 },
        }}
      >
        <Box
          sx={{
            ...SHELL_SX,
            px: { xs: 0, sm: 3 },
            height: NAV_HEIGHT,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "stretch",
          }}
        >
          <Typography variant="h1" sx={{ display: { xs: "none", sm: "block" }, alignSelf: "center" }}>
            cord
          </Typography>
          <Box component="nav" aria-label="Pages" sx={{ display: "flex", flex: { xs: 1, sm: "none" }, ml: { sm: "auto" } }}>
            {pages.map((p) => (
              <Box
                key={p}
                component="button"
                type="button"
                aria-current={p === page ? "page" : undefined}
                onClick={() => go(p)}
                sx={{ ...cellSx(p === page), flex: { xs: "1 1 auto", sm: "none" }, px: { xs: 0.5, sm: 2.5 }, fontSize: 14 }}
              >
                {p}
              </Box>
            ))}
          </Box>
          <Box
            component="button"
            type="button"
            aria-label="Help"
            aria-haspopup="dialog"
            onClick={() => setHelpOpen(true)}
            sx={{
              ...cellSx(false),
              flex: "none",
              width: NAV_HEIGHT,
              fontSize: 18,
              fontWeight: 700,
              borderLeft: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            ?
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          ...SHELL_SX,
          pt: { xs: 1.5, sm: `${NAV_HEIGHT + 24}px` },
          pb: { xs: `calc(${NAV_HEIGHT + 24}px + ${INSET})`, sm: 5 },
        }}
      >
        {page === "chords" && <Chords />}
        {page === "songs" && <Songs />}
        {page === "progressions" && <Progressions />}
      </Box>
      <HelpModal page={page} open={helpOpen} onClose={() => setHelpOpen(false)} />
    </Box>
  );
}
