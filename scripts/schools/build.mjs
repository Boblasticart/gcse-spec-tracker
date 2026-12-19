// Builds content/schools/schools.json: every school in England that entered
// students for GCSEs, with the subjects (from the courses this site offers)
// it entered students for. Source: DfE "Key stage 4 performance", school-level
// subject entries (Open Government Licence). Runs in GitHub Actions
// (.github/workflows/schools.yml), because the Claude workspace cannot reach
// gov.uk. No dependencies.
//
//   node scripts/schools/build.mjs <file.csv>
import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

/** Same order as COURSES in src/content/catalogue.ts (tests check this). */
export const COURSE_IDS = ["physics", "biology", "chemistry", "maths", "cs", "geography", "englit", "business", "englang", "combsci", "history", "rs", "french", "spanish", "pe"];

/** subject text (lower case) -> course id, or null when it is not one we offer. */
export function courseFor(text) {
  const t = text.toLowerCase();
  if (/english language/.test(t)) return "englang";
  if (/english literature/.test(t)) return "englit";
  if (/combined science|double award|science: double|trilogy|synergy/.test(t)) return "combsci";
  if (/\bbiology\b/.test(t) && !/human/.test(t)) return "biology";
  if (/\bchemistry\b/.test(t)) return "chemistry";
  if (/\bphysics\b/.test(t)) return "physics";
  if (/\b(mathematics|maths)\b/.test(t) && !/further|additional|statistic/.test(t)) return "maths";
  if (/computer science|computing/.test(t) && !/information/.test(t)) return "cs";
  if (/\bgeography\b/.test(t)) return "geography";
  if (/\bhistory\b/.test(t) && !/ancient|art/.test(t)) return "history";
  if (/religious (studies|education)/.test(t)) return "rs";
  if (/\bfrench\b/.test(t)) return "french";
  if (/\bspanish\b/.test(t)) return "spanish";
  if (/physical education/.test(t)) return "pe";
  if (/\bbusiness\b/.test(t)) return "business";
  return null;
}

/** Splits one CSV line (quotes, doubled quotes inside quotes). */
export function splitCsv(line) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const tidy = (s) => s.replace(/\s+/g, " ").trim();

async function main(file, out = "content/schools/schools.json") {
  const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let head = null;
  const schools = new Map();
  const unmatched = new Map();
  let year = "";
  let rows = 0;
  for await (const raw of rl) {
    const line = raw.replace(/^\uFEFF/, "");
    if (!head) { head = splitCsv(line).map((h) => h.trim().toLowerCase()); continue; }
    if (!line) continue;
    const f = splitCsv(line);
    const get = (name) => { const i = head.indexOf(name); return i < 0 ? "" : (f[i] ?? ""); };
    rows++;
    const urn = get("school_urn").trim();
    if (!/^\d+$/.test(urn)) continue;
    const qual = `${get("qualification_type")} ${get("qualification_detailed")}`;
    if (qual.trim() && !/gcse/i.test(qual)) continue;
    const n = get("number_achieving").trim().toLowerCase();
    if (n && /^\d+$/.test(n) && Number(n) === 0) continue;
    if (n === "z" || n === "x") continue;
    year ||= get("time_period");
    let s = schools.get(urn);
    if (!s) { s = { name: tidy(get("school_name")), la: tidy(get("la_name")), mask: 0 }; schools.set(urn, s); }
    const subj = [get("subject"), get("subject_discount_group"), get("subject_detailed")].filter(Boolean);
    const course = subj.map(courseFor).find(Boolean) ?? null;
    if (course) s.mask |= 1 << COURSE_IDS.indexOf(course);
    else { const k = tidy(subj.join(" | ")); unmatched.set(k, (unmatched.get(k) ?? 0) + 1); }
  }
  const list = [...schools.entries()].filter(([, s]) => s.name).map(([urn, s]) => [Number(urn), s.name, s.la, s.mask]).sort((a, b) => a[1].localeCompare(b[1]));
  const yr = /^\d{6}$/.test(year) ? `${year.slice(0, 4)}/${year.slice(4)}` : year;
  const doc = { source: "Department for Education, Key stage 4 performance: school-level GCSE subject entries (Open Government Licence v3.0)", year: yr, courses: COURSE_IDS, schools: list };
  writeFileSync(out, JSON.stringify(doc) + "\n");
  writeFileSync(out.replace(/schools\.json$/, "unmatched.txt"), [...unmatched.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v}\t${k}`).join("\n") + "\n");
  console.log(`${rows} rows, ${list.length} schools, year ${yr}, ${unmatched.size} other subjects`);
  if (list.length < 1000) throw new Error("Too few schools: the file layout may have changed");
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  if (!process.argv[2]) throw new Error("usage: build.mjs <file.csv>");
  await main(process.argv[2], process.argv[3]);
}
