import { useMemo, useState } from "react";
import { chords, type Chord, type Tuning } from "./chords";
import { rootOf } from "./roots";

const tuningOf = (c: Chord): Tuning => c.tuning ?? "standard";

/** Root + search + tuning state behind the chords page and the chord picker. */
export function useChordBrowser() {
  const [root, setRootState] = useState(0);
  const [query, setQuery] = useState("");
  const [tuning, setTuningState] = useState<Tuning>("standard");

  const inTuning = useMemo(() => chords.filter((c) => tuningOf(c) === tuning), [tuning]);
  const available = useMemo(() => new Set(inTuning.map(rootOf)), [inTuning]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return inTuning.filter((c) => rootOf(c) === root);
    const hits = inTuning.filter(
      (c) => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q),
    );
    // "b" should lead with B, not with everything that has a b in it.
    const rank = (c: Chord) => {
      const name = c.name.toLowerCase();
      return name === q ? 0 : name.startsWith(q) ? 1 : 2;
    };
    return hits.sort((a, b) => rank(a) - rank(b));
  }, [inTuning, q, root]);

  const chordsForRoot = (r: number, t: Tuning = tuning) =>
    chords.filter((c) => tuningOf(c) === t && rootOf(c) === r);

  return {
    root,
    setRoot: (r: number) => {
      setRootState(r);
      setQuery("");
    },
    query,
    setQuery,
    searching: q !== "",
    tuning,
    /** Switches tuning, moving to a root that has chords. Returns that root. */
    setTuning: (t: Tuning) => {
      const next =
        chordsForRoot(root, t).length > 0
          ? root
          : rootOf(chords.find((c) => tuningOf(c) === t) ?? chords[0]);
      setTuningState(t);
      setRootState(next);
      return next;
    },
    /** Points the browser at a chord chosen from somewhere else. */
    reveal: (c: Chord) => {
      setTuningState(tuningOf(c));
      setRootState(rootOf(c));
    },
    available,
    results,
    chordsForRoot,
  };
}

export type ChordBrowserState = ReturnType<typeof useChordBrowser>;
