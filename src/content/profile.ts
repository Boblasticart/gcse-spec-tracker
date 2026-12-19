/**
 * The student's profile, chosen on the welcome page after signing up:
 * year group and school. Saved to doc `settings/profile`. Pages in the app
 * send students without one to /welcome.
 */
import { CATALOGUE, COURSES, NOT_TAKING, specsForCourse, type BoardsDoc, type Spec } from "./catalogue";
import type { CourseId } from "./types";

export const PROFILE_PATH = "settings/profile";

export const YEARS = [
  { id: "9", label: "Year 9" },
  { id: "10", label: "Year 10" },
  { id: "11", label: "Year 11" },
  { id: "other", label: "Other / resitting" },
] as const;

export type YearId = (typeof YEARS)[number]["id"];

export interface SchoolRef {
  urn: number;
  name: string;
  la: string;
}

export interface ProfileDoc {
  year: YearId;
  /** null: the student's school isn't in our list (they chose subjects by hand). */
  school: SchoolRef | null;
  v: 1;
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export const isYear = (v: unknown): v is YearId => YEARS.some((y) => y.id === v);

/** A valid profile, or null when there isn't one yet. */
export function asProfile(data: unknown): ProfileDoc | null {
  if (!isRecord(data) || !isYear(data.year)) return null;
  const s = data.school;
  const school =
    isRecord(s) && typeof s.urn === "number" && typeof s.name === "string" ? { urn: s.urn, name: s.name, la: typeof s.la === "string" ? s.la : "" } : null;
  return { year: data.year, school, v: 1 };
}

/**
 * Specs the site doesn't have yet. They show in the board menus as "not on
 * the site yet" so students can see we know about them.
 */
export const UNAVAILABLE: readonly { course: CourseId; label: string }[] = [
  { course: "maths", label: "OCR J560 Foundation" },
  { course: "combsci", label: "AQA 8464 Trilogy" },
  { course: "combsci", label: "AQA 8465 Synergy" },
  { course: "combsci", label: "OCR J250 Gateway A" },
];

export const unavailableFor = (course: CourseId): string[] => UNAVAILABLE.filter((u) => u.course === course).map((u) => u.label);

/** Courses that have at least one spec, in tab order. */
export function offeredCourses(catalogue: readonly Spec[] = CATALOGUE): { id: CourseId; name: string; specs: Spec[] }[] {
  return COURSES.map((c) => ({ ...c, specs: specsForCourse(c.id, catalogue) })).filter((c) => c.specs.length > 0);
}

/** The spec picked for a newly ticked course: the first one listed (the legacy spec where there is one). */
export function firstSpecId(course: CourseId, catalogue: readonly Spec[] = CATALOGUE): string {
  return specsForCourse(course, catalogue)[0]?.id ?? NOT_TAKING;
}

/** The boards doc for exactly these picks: every other course is "not taking". Unknown fields are kept. */
export function boardsFromPicks(existing: unknown, picks: Partial<Record<CourseId, string>>): BoardsDoc & Record<string, unknown> {
  const boards: BoardsDoc["boards"] = {};
  for (const c of COURSES) boards[c.id] = picks[c.id] ?? NOT_TAKING;
  return { ...(isRecord(existing) ? existing : {}), boards, v: 1 };
}
