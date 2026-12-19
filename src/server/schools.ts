import "server-only";

import raw from "../../content/schools/schools.json";
import type { CourseId } from "@/content";

/**
 * Schools in England with the GCSEs they entered students for, from the DfE's
 * published Key stage 4 data (built by .github/workflows/schools.yml).
 */
interface SchoolsFile {
  source: string;
  year: string;
  courses: string[];
  schools: [number, string, string, number][];
}

export interface SchoolHit {
  urn: number;
  name: string;
  la: string;
  courses: CourseId[];
}

const data = raw as unknown as SchoolsFile;

export const SCHOOLS_YEAR = data.year;

export const normalise = (s: string): string =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const index = data.schools.map(([urn, name, la, mask]) => ({ urn, name, la, mask, key: normalise(`${name} ${la}`), nameKey: normalise(name) }));

const toHit = (s: (typeof index)[number]): SchoolHit => ({
  urn: s.urn,
  name: s.name,
  la: s.la,
  courses: data.courses.filter((_, i) => s.mask & (1 << i)) as CourseId[],
});

/** Schools whose name or area contains every word typed, best matches first. */
export function searchSchools(query: string, limit = 20): SchoolHit[] {
  const q = normalise(query);
  if (q.length < 2) return [];
  if (/^\d{6}$/.test(q)) {
    const s = index.find((x) => x.urn === Number(q));
    return s ? [toHit(s)] : [];
  }
  const words = q.split(" ");
  const rank = (s: (typeof index)[number]): number =>
    s.nameKey.startsWith(q) ? 0 : ` ${s.nameKey}`.includes(` ${words[0]}`) ? 1 : 2;
  return index
    .filter((s) => words.every((w) => s.key.includes(w)))
    .map((s) => ({ s, r: rank(s) }))
    .sort((a, b) => a.r - b.r || a.s.name.localeCompare(b.s.name))
    .slice(0, limit)
    .map(({ s }) => toHit(s));
}

export function findSchool(urn: number): SchoolHit | undefined {
  const s = index.find((x) => x.urn === urn);
  return s ? toHit(s) : undefined;
}
