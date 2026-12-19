import { describe, expect, it } from "vitest";

import { COURSES, asProfile, boardsFromPicks, firstSpecId, unavailableFor } from "@/content";
import { findSchool, normalise, searchSchools } from "@/server/schools";

import { COURSE_IDS, courseFor, splitCsv } from "../../scripts/schools/build.mjs";

describe("school list", () => {
  it("uses the same course order as the catalogue", () => {
    expect(COURSE_IDS).toEqual(COURSES.map((c) => c.id));
  });

  it("maps the DfE subject names onto our courses", () => {
    expect(courseFor("Mathematics")).toBe("maths");
    expect(courseFor("Further Mathematics")).toBeNull();
    expect(courseFor("Science: Double Award | Combined Science")).toBe("combsci");
    expect(courseFor("Ancient History")).toBeNull();
    expect(courseFor("Physical Education")).toBe("pe");
    expect(courseFor("Art and Design")).toBeNull();
    expect(splitCsv('1,"St Mary\'s, Leeds","a ""b"""')).toEqual(["1", "St Mary's, Leeds", 'a "b"']);
  });

  it("finds schools by name and area, best matches first", () => {
    expect(normalise("St. Mary's & St John")).toBe("st mary s and st john");
    expect(searchSchools("a")).toEqual([]);
    const hits = searchSchools("crofton");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]?.name.toLowerCase().startsWith("crofton")).toBe(true);
    expect(hits[0]?.courses).toContain("maths");
    expect(searchSchools("school", 5)).toHaveLength(5);
    const one = hits[0];
    expect(one && findSchool(one.urn)?.name).toBe(one?.name);
    expect(one && searchSchools(String(one.urn))[0]?.urn).toBe(one?.urn);
  });
});

describe("profile", () => {
  it("reads only valid profiles", () => {
    expect(asProfile(null)).toBeNull();
    expect(asProfile({ year: "12" })).toBeNull();
    expect(asProfile({ year: "10", school: null })).toEqual({ year: "10", school: null, v: 1 });
    expect(asProfile({ year: "11", school: { urn: 1, name: "X", la: "Y" } })?.school?.name).toBe("X");
  });

  it("turns picks into a boards doc with every other course not taken", () => {
    const doc = boardsFromPicks({ boards: { physics: "phy" }, extra: 1 }, { maths: firstSpecId("maths") });
    expect(doc.boards.maths).toBe("maths");
    expect(doc.boards.physics).toBe("");
    expect(doc.extra).toBe(1);
    expect(Object.keys(doc.boards)).toHaveLength(COURSES.length);
  });

  it("lists the specs we don't have yet", () => {
    expect(unavailableFor("combsci")).toContain("AQA 8464 Trilogy");
    expect(unavailableFor("maths")).toEqual(["OCR J560 Foundation"]);
  });
});
