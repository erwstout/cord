// What songs and progressions share: titled lists of chord sections that are
// saved in the browser and can be exported to, and imported from, a file.

export type Section = {
  id: string;
  label: string;
  chordIds: string[];
};

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((v) => typeof v === "string");

/**
 * Reads sections from untrusted JSON, or null if any is malformed. `extend`
 * adds the fields that only one kind of document has.
 */
export function parseSections<S extends Section>(
  value: unknown,
  extend: (section: Section, raw: Record<string, unknown>) => S,
): S[] | null {
  if (!Array.isArray(value)) return null;
  const seen = new Set<string>();
  const sections: S[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) return null;
    const { id, label, chordIds } = raw;
    if (typeof id !== "string" || typeof label !== "string" || !isStringList(chordIds)) return null;
    // Two sections with one id would be edited and deleted together.
    const uniqueId = seen.has(id) ? newId() : id;
    seen.add(uniqueId);
    sections.push(extend({ id: uniqueId, label, chordIds }, raw));
  }
  return sections;
}

/** Reads a saved document, or null if there is none or it can't be read. */
export function loadDocument<D>(key: string, parse: (value: unknown) => D | null): D | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? parse(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveDocument(key: string, doc: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(doc));
  } catch {
    // ignore quota / privacy mode
  }
}

export function fileName(title: string, fallback: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || fallback}.cord.json`;
}

export function downloadDocument(doc: { title: string }, fallbackName: string): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName(doc.title, fallbackName);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
