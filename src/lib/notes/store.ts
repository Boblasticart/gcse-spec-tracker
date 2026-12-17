/**
 * Where prepared notes live.
 *
 * - The legacy specs: `data/notes/{pid}.json` (never modified), read by the server.
 * - Every catalogue spec, and legacy Business (which never had notes): `content/notes/{specId}/{topicIndex}.json`, one file per topic
 *   holding `{ [pid]: note }`. These are copied to `public/` at build time and served as
 *   static files from the CDN, and the browser loads them, so the ~300 MB of notes never
 *   goes into the server bundle.
 */
import { LEGACY_COURSE } from "@/content/catalogue";

export const NOTES_URL_PREFIX = "/content/notes";

const PID_RE = /^([a-z][a-z0-9_]{1,40})\.(\d{1,4})\.(\d{1,4})$/;

export function isLegacySpecId(specId: string): boolean {
  return Object.hasOwn(LEGACY_COURSE, specId);
}

/** Legacy specs that never had prepared notes in `data/notes`: theirs are written and stored like a catalogue spec's. */
const LEGACY_WITHOUT_NOTES: ReadonlySet<string> = new Set(["bus"]);

/** True when a spec's notes are the legacy ones in `data/notes` (never rewritten). */
export function hasLegacyNotes(specId: string): boolean {
  return isLegacySpecId(specId) && !LEGACY_WITHOUT_NOTES.has(specId);
}

/** The static file holding a point's note, or null for points with legacy notes and bad ids. */
export function noteShardPath(pid: string): string | null {
  const m = PID_RE.exec(pid);
  if (!m || hasLegacyNotes(m[1]!)) return null;
  return `${NOTES_URL_PREFIX}/${m[1]}/${m[2]}.json`;
}
