"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { useDocs, useEngine } from "@/client/sync/react";
import { BOARDS_PATH, CATALOGUE, COURSES, NOT_TAKING, asBoards, chosenSpecId, firstSpecId, specLabel, specsForCourse, unavailableFor, withBoard, type CourseId } from "@/content";
import { Button } from "@/ui/button";
import { cardClass } from "@/ui/card";

const OFFERED = COURSES.map((c) => ({ ...c, specs: specsForCourse(c.id, CATALOGUE) })).filter((c) => c.specs.length > 0);

/** A colour per subject, used for the small dot beside its name. */
const DOT: Record<CourseId, string> = {
  physics: "#6366f1",
  biology: "#10b981",
  chemistry: "#f59e0b",
  maths: "#3b82f6",
  cs: "#8b5cf6",
  geography: "#14b8a6",
  englit: "#ec4899",
  business: "#eab308",
  englang: "#f43f5e",
  combsci: "#22c55e",
  history: "#d97706",
  rs: "#0ea5e9",
  french: "#2563eb",
  spanish: "#ef4444",
  pe: "#f97316",
};

/**
 * Settings: which exam board (and tier) the student takes for each subject.
 * Subjects they take are listed with a board menu ("Not taking" removes one);
 * the rest sit underneath as "+ Subject" buttons. Saved to `settings/boards`;
 * progress is kept per spec, so switching back later shows the earlier progress.
 *
 * Until a student has confirmed their boards once (older accounts that never
 * chose), the panel sits at the top of the dashboard ("top"); afterwards it
 * lives with the other settings ("settings").
 */
export function BoardsPanel({ placement }: { placement: "top" | "settings" }) {
  const engine = useEngine();
  const reduce = useReducedMotion();
  const phase = useDocs((s) => s.phase);
  const entry = useDocs((s) => s.docs[BOARDS_PATH]);
  const doc = entry?.data;
  const confirmed = entry !== undefined && entry.data !== null && entry.data !== undefined;
  if (phase !== "ready") return null;
  if ((placement === "top") === confirmed) return null;

  const choose = (course: CourseId, specId: string): void => engine.update(BOARDS_PATH, (cur) => withBoard(cur, course, specId));
  const confirm = (): void => engine.update(BOARDS_PATH, (cur) => ({ ...asBoards(cur), ...(cur && typeof cur === "object" ? cur : {}) }));

  const taking = OFFERED.filter((c) => chosenSpecId(doc, c.id) !== NOT_TAKING);
  const others = OFFERED.filter((c) => chosenSpecId(doc, c.id) === NOT_TAKING);
  const anim = reduce
    ? {}
    : { layout: true, initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 }, transition: { duration: 0.2 } };

  return (
    <section id="boards" aria-labelledby="boards-title" className={cardClass(false, placement === "top" ? "mt-8 p-5 sm:p-6" : "p-5 sm:p-6")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="boards-title" className="font-heading text-lg font-semibold">
          {placement === "top" ? "Check your subjects and exam boards" : "Your subjects and exam boards"}
        </h2>
        <p className="text-sm text-muted" data-testid="boards-count">
          {taking.length} {taking.length === 1 ? "subject" : "subjects"}
        </p>
      </div>
      <p className="mt-1 text-sm text-muted">Change a board any time. If you switch back, your earlier progress is still there.</p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false}>
          {taking.map((c) => {
            const id = `board-${c.id}`;
            return (
              <motion.li
                key={c.id}
                {...anim}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 px-3 py-2 transition-colors hover:border-line-strong"
              >
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: DOT[c.id], boxShadow: `0 0 0 3px color-mix(in oklab, ${DOT[c.id]} 22%, transparent)` }} />
                <label htmlFor={id} className="min-w-0 flex-1 truncate text-sm font-medium">
                  {c.name}
                </label>
                <select
                  id={id}
                  value={chosenSpecId(doc, c.id)}
                  onChange={(e) => choose(c.id, e.target.value)}
                  className="select-pill max-w-[55%] shrink-0 cursor-pointer truncate rounded-lg border border-line bg-surface py-1.5 pl-2.5 text-xs font-medium text-fg transition-colors hover:border-line-strong"
                >
                  {c.specs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {specLabel(s)}
                    </option>
                  ))}
                  {unavailableFor(c.id).map((m) => (
                    <option key={m} disabled>
                      {m} (not on the site yet)
                    </option>
                  ))}
                  <option value={NOT_TAKING}>Not taking</option>
                </select>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {others.length > 0 ? (
        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Add a subject</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            <AnimatePresence initial={false}>
              {others.map((c) => (
                <motion.li key={c.id} {...anim}>
                  <button
                    type="button"
                    aria-label={`Add ${c.name}`}
                    onClick={() => choose(c.id, firstSpecId(c.id))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 py-1 text-sm text-muted transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-text"
                  >
                    <span aria-hidden="true">+</span>
                    {c.name}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      ) : null}

      {placement === "top" ? (
        <Button className="mt-5" onClick={confirm}>
          These are right
        </Button>
      ) : null}
    </section>
  );
}
