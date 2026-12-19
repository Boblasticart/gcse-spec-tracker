import "server-only";

import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { BOARDS_PATH, CATALOGUE, COURSES, PROFILE_PATH, YEARS, asProfile, boardsFromPicks, type CourseId, type ProfileDoc } from "@/content";

import { requireUser } from "./auth/session";
import { readDoc, putDocs } from "./docs/service";
import { assertSameOrigin, handler, HttpError, json, parseJson } from "./http";
import { findSchool, SCHOOLS_YEAR, searchSchools } from "./schools";

/** GET /api/schools?q=  up to 20 schools matching the words typed. */
export const searchSchoolsRoute = handler(async (request: Request) => {
  await requireUser(request);
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 100);
  return json({ ok: true, year: SCHOOLS_YEAR, schools: searchSchools(q) });
});

const courseIds = COURSES.map((c) => c.id) as [CourseId, ...CourseId[]];

export const profileSchema = z.object({
  year: z.enum(YEARS.map((y) => y.id) as [string, ...string[]]),
  /** A school's URN from the list, or null for "my school isn't listed". */
  school: z.number().int().positive().nullable(),
  /** Chosen spec per course the student takes. */
  boards: z.partialRecord(z.enum(courseIds), z.string().max(60)),
});

/** True once the student has finished the welcome page. */
export async function hasProfile(userId: string): Promise<boolean> {
  return asProfile((await readDoc(userId, PROFILE_PATH))?.data) !== null;
}

/** POST /api/profile  { year, school, boards }: saves the welcome page's choices. */
export const saveProfileRoute = handler(async (request: Request) => {
  assertSameOrigin(request);
  const { user } = await requireUser(request);
  const body = await parseJson(request, profileSchema);
  const picks: Partial<Record<CourseId, string>> = {};
  for (const [course, specId] of Object.entries(body.boards) as [CourseId, string][]) {
    if (!CATALOGUE.some((s) => s.id === specId && s.course === course)) {
      throw new HttpError(400, "INVALID_INPUT", "One of those exam boards isn't one we offer.");
    }
    picks[course] = specId;
  }
  if (Object.keys(picks).length === 0) throw new HttpError(400, "INVALID_INPUT", "Pick at least one subject.");
  let school: ProfileDoc["school"] = null;
  if (body.school !== null) {
    const hit = findSchool(body.school);
    if (!hit) throw new HttpError(400, "INVALID_INPUT", "We couldn't find that school.");
    school = { urn: hit.urn, name: hit.name, la: hit.la };
  }
  const profile: ProfileDoc = { year: body.year as ProfileDoc["year"], school, v: 1 };
  const [oldProfile, oldBoards] = await Promise.all([readDoc(user.id, PROFILE_PATH), readDoc(user.id, BOARDS_PATH)]);
  await putDocs(
    user.id,
    [
      { path: PROFILE_PATH, data: profile as unknown as Prisma.InputJsonValue, baseVersion: oldProfile?.version ?? 0 },
      { path: BOARDS_PATH, data: boardsFromPicks(oldBoards?.data, picks) as unknown as Prisma.InputJsonValue, baseVersion: oldBoards?.version ?? 0 },
    ],
    { force: true },
  );
  return json({ ok: true });
});
