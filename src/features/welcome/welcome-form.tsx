"use client";

import { useEffect, useId, useState, type FormEvent } from "react";

import { api } from "@/client/api";
import { YEARS, firstSpecId, offeredCourses, specLabel, unavailableFor, type CourseId, type YearId } from "@/content";
import { Button } from "@/ui/button";
import { cardClass } from "@/ui/card";
import { FormAlert } from "@/ui/field";

interface SchoolHit {
  urn: number;
  name: string;
  la: string;
  courses: CourseId[];
}

const COURSES = offeredCourses();

/** Everyone takes these, so they start ticked when choosing subjects by hand. */
const CORE: readonly CourseId[] = ["englang", "englit", "maths"];

const picksFor = (courses: readonly CourseId[]): Partial<Record<CourseId, string>> =>
  Object.fromEntries(courses.filter((c) => COURSES.some((x) => x.id === c)).map((c) => [c, firstSpecId(c)]));

/**
 * The welcome page: year group, then school (search, which ticks the GCSEs
 * that school entered students for), or "my school isn't listed" and the
 * subjects by hand. Each ticked subject gets an exam board.
 */
export function WelcomeForm({ next }: { next: string }) {
  const [year, setYear] = useState<YearId | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SchoolHit[] | null>(null);
  const [dataYear, setDataYear] = useState("");
  const [school, setSchool] = useState<SchoolHit | null>(null);
  const [manual, setManual] = useState(false);
  const [picks, setPicks] = useState<Partial<Record<CourseId, string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchId = useId();

  // Search as the student types (after a short pause).
  useEffect(() => {
    if (school || manual) return;
    const q = query.trim();
    if (q.length < 2) return;
    let live = true;
    const t = setTimeout(async () => {
      const res = await api<{ schools: SchoolHit[]; year: string }>(`/api/schools?q=${encodeURIComponent(q)}`);
      if (!live) return;
      if (res.ok) {
        setResults(res.schools);
        setDataYear(res.year);
      } else setError(res.message);
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [query, school, manual]);

  const chooseSchool = (s: SchoolHit): void => {
    setSchool(s);
    setManual(false);
    setPicks(picksFor(s.courses));
    setError(null);
  };
  const chooseManual = (): void => {
    setSchool(null);
    setManual(true);
    setPicks(picksFor(CORE));
    setError(null);
  };
  const resetSchool = (): void => {
    setSchool(null);
    setManual(false);
    setPicks({});
  };
  const toggle = (c: CourseId, on: boolean): void =>
    setPicks((p) => {
      const n = { ...p };
      if (on) n[c] = firstSpecId(c);
      else delete n[c];
      return n;
    });

  const chosen = Object.keys(picks).length;
  const shown = query.trim().length >= 2 ? results : null;
  const ready = !!year && (!!school || manual) && chosen > 0;

  const submit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!year) return setError("Pick your year group.");
    if (!school && !manual) return setError("Find your school, or choose “My school isn't listed”.");
    if (chosen === 0) return setError("Tick at least one subject.");
    setBusy(true);
    setError(null);
    const res = await api("/api/profile", { body: { year, school: school?.urn ?? null, boards: picks } });
    if (res.ok) {
      window.location.assign(next);
      return;
    }
    setBusy(false);
    setError(res.message);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Welcome! Let&apos;s set up your tracker</h1>
        <p className="mt-2 text-muted">Three quick questions and you&apos;re in. You can change your subjects later in Settings.</p>
      </div>

      <fieldset className={cardClass(false, "p-5")}>
        <legend className="sr-only">Your year group</legend>
        <h2 className="font-heading text-lg font-semibold" aria-hidden="true">
          1. What year are you in?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {YEARS.map((y) => (
            <label
              key={y.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
            >
              <input type="radio" name="year" value={y.id} checked={year === y.id} onChange={() => setYear(y.id)} />
              {y.label}
            </label>
          ))}
        </div>
      </fieldset>

      <section className={cardClass(false, "p-5")} aria-labelledby="school-title">
        <h2 id="school-title" className="font-heading text-lg font-semibold">
          2. Which school do you go to?
        </h2>
        {school ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p data-testid="chosen-school">
              <span className="font-medium">{school.name}</span> <span className="text-muted">· {school.la}</span>
            </p>
            <Button type="button" variant="secondary" onClick={resetSchool}>
              Change school
            </Button>
          </div>
        ) : manual ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p>No problem: pick your subjects below.</p>
            <Button type="button" variant="secondary" onClick={resetSchool}>
              Search again
            </Button>
          </div>
        ) : (
          <div className="mt-3">
            <label htmlFor={searchId} className="text-sm font-medium">
              Search for your school
            </label>
            <input
              id={searchId}
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="School name or town, e.g. Crofton School"
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2"
              aria-describedby={`${searchId}-hint`}
            />
            <p id={`${searchId}-hint`} className="mt-1 text-xs text-muted">
              Schools in England that entered students for GCSEs{dataYear ? ` in ${dataYear}` : ""}.
            </p>
            {shown ? (
              shown.length > 0 ? (
                <ul className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-line" aria-label="Matching schools">
                  {shown.map((s) => (
                    <li key={s.urn} className="border-b border-line last:border-b-0">
                      <button type="button" onClick={() => chooseSchool(s)} className="w-full px-3 py-2 text-left hover:bg-accent-soft focus-visible:bg-accent-soft">
                        <span className="font-medium">{s.name}</span> <span className="text-sm text-muted">· {s.la}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm" role="status">
                  No schools match that.
                </p>
              )
            ) : null}
            <Button type="button" variant="secondary" className="mt-3" onClick={chooseManual}>
              My school isn&apos;t listed
            </Button>
          </div>
        )}
      </section>

      {school || manual ? (
        <fieldset className={cardClass(false, "p-5")}>
          <legend className="sr-only">Your subjects</legend>
          <h2 className="font-heading text-lg font-semibold" aria-hidden="true">
            3. Your GCSE subjects
          </h2>
          <p className="mt-1 text-sm text-muted">
            {school
              ? "We've ticked the subjects your school entered students for. Untick any you don't take, and pick your exam board."
              : "Tick every subject you take and pick your exam board."}{" "}
            Most students take either Combined Science or the three separate sciences.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {COURSES.map((c) => {
              const on = picks[c.id] !== undefined;
              const missing = unavailableFor(c.id);
              return (
                <li key={c.id} className="flex flex-col gap-1 rounded-lg border border-line p-3">
                  <label className="flex items-center gap-2 font-medium">
                    <input type="checkbox" checked={on} onChange={(e) => toggle(c.id, e.target.checked)} />
                    {c.name}
                  </label>
                  {on ? (
                    <select
                      aria-label={`${c.name} exam board`}
                      value={picks[c.id]}
                      onChange={(e) => setPicks((p) => ({ ...p, [c.id]: e.target.value }))}
                      className="select-pill w-full cursor-pointer rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm"
                    >
                      {c.specs.map((s) => (
                        <option key={s.id} value={s.id}>
                          {specLabel(s)}
                        </option>
                      ))}
                      {missing.map((m) => (
                        <option key={m} disabled>
                          {m} (not on the site yet)
                        </option>
                      ))}
                    </select>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Not on the site yet: {[...new Set(COURSES.flatMap((c) => unavailableFor(c.id)))].join(", ")}. Art, Music, Drama and other subjects aren&apos;t covered yet either.
          </p>
        </fieldset>
      ) : null}

      {error ? <FormAlert>{error}</FormAlert> : null}
      <div>
        <Button type="submit" busy={busy} disabled={!ready}>
          Start tracking
        </Button>
      </div>
    </form>
  );
}
