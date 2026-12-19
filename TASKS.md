# Job queue for the nightly "GCSE tracker rebuild" runs

Runs read **only this file and `docs/CONTEXT.md`**. Keep this file short: finished jobs are removed from here and logged in one line in `docs/DONE.md`, which runs never need to read.

## Status

```
RUN LOCK:       running since 2026-12-19 21:00 UTC, session live chat with the owner (session_01Sm3c8kiD2x2ExFZfeDMyHv)
CURRENT JOB:    J15 Sign-in for everything, welcome step (year + school), school GCSE options, then go live
CURRENT STEPS:
- [ ] 1. School data: GitHub Actions workflow builds content/schools/schools.json from DfE KS4 2024/25 school-level subject entries (England)
- [ ] 2. Every page needs sign-in (spec, notes, papers too); front page = sign up / sign in
- [ ] 3. Welcome page: year group + school search (pre-ticks the school's subjects) or manual subject menu; saves settings/profile + settings/boards; app pages send new accounts there
- [ ] 4. Courses we can't offer yet (OCR J560 Foundation, AQA 8464, AQA 8465, OCR J250) shown as "not on the site yet"
- [ ] 5. Go live: fast-forward main to rebuild (owner OK given in chat 2026-12-19: "lets add them to our site", after sign-in is required)
LAST RUN ENDED: 2026-12-19 01:40 UTC. Pipeline healthy (last run 18 Dec 15:14). Only bus.2.3 was left (failed twice on gemini: no exam questions), so Claude wrote it with add.ts (passed the check, CI green) and J14 is listed as ready. Notes: 5207/5207 (STATUS.md recounts on the next pipeline run, which also publishes bus.2.3 live). Next: nothing to do until the owner sends spec PDFs or ticks a ready line; runs only check the pipeline.
```

## Claude is also writing notes (owner asked in chat, 2026-11-16; restarted 2026-11-20: "lets utilise groq key more until limit and well let you write notes lets aim for 500 every day")

- **Goal set by the owner (2026-11-20): about 500 new notes a day, wanted by Friday 27 Nov.** Pipeline plus Claude together. If that isn't reachable, the owner will get more AI keys: say plainly in each message how many were made and how far short of 500 it is.
- **19 Dec 2026: every spec point now has a note (Claude wrote the last one, bus.2.3), so there is nothing left for Claude to write.** Earlier rule: every nightly run, after the pipeline check, writes notes with the rest of its usage. Claude-written notes go through the same repairs and quality gate (`scripts/notes/add.ts`), are saved to the same files and marked `by: claude/...`; the pipeline skips points that already have a note.
- How: list missing points (kind.items() where !done), then hand 3 points each to a few general-purpose subagents in parallel: each runs `tsx scripts/notes/add.ts prompt <id>`, writes `<id>.json` in the scratchpad, runs `add.ts check <file> <okdir>` and fixes until OK. Then `tsx scripts/notes/add.ts save <okdir> claude/<model>`, commit, push. About 35k tokens per note. The check needs Playwright: if `@playwright/test` is missing, make a stand-in package that re-exports /opt/npm-tools/node_modules/playwright and set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
- To avoid clashing with the pipeline (which is on maths, then English), Claude works on the sciences: `bio_edx` first, then `chem_edx`, `phy_edx`, then the OCR sciences. Only topic files are touched, never progress.json / failures.json.
- Done so far: 18 bio_edx notes (16 Nov) + 12 (20 Nov: bio_edx 0.2, 0.3, 0.6, 0.7, 0.10, 0.11, 1.0, 1.3, 1.4, 1.7, 1.8, 1.11) + 12 (21 Nov: bio_edx 1.12, 2.3-2.13) + 60 (22 Nov: bio_edx 2.14-6.13, 4 rounds of 5 subagents x 3 points) + 76 (23 Nov: bio_edx 6.14-8.14, so bio_edx is finished; chem_edx 0.0-3.14) + chem_edx 4.0-9.17 and phy_edx 0.0-4.2 (24-25 Nov) + 75 (26 Nov: phy_edx 4.3-12.5) + 80 (27 Nov: phy_edx 12.6-14.6, phy_ocra 0.0-11.2) + 82 (28 Nov: phy_ocra 11.4-20.4, phy_ocrb 0.0-3.10). + 60 (29 Nov: phy_ocrb 3.11-7.2, chem_ocrb 0.0-7.3, chem_ocra 0.0-2.0; cut off before logging) + 3 Dec: the 9 stuck points (bio_ocrb x4, chem_ocra x3, maths_eduqas x2, so all sciences and all maths are finished), bus_ocr (finished), bus_eduqas (finished), bus_aqa 0.0-0.6 (99 that day). + 12 Dec: 98 (cs_aqa 1.5-7.3, geo stuck x2, rs_ocr 0.0-6.1). Claude now works on Business (last in the pipeline's order, so no clash): bus_eduqas, then bus_aqa, then PE. The check needs `@playwright/test`, and Node ignores NODE_PATH for imports: put the stand-in package at `node_modules/@playwright/test` inside the repo (gitignored) or use an import resolve hook that falls back to /opt/npm-tools/node_modules. Stop when the owner says stop.

## Queue (top = next)

- **J15 (owner, chat 2026-12-19):** "Leave the ones you cant add but note we dont have them and lets add them to the our site. Before we add we now require a sign in or sign up by any user to unlock our site so make sure users can make accounts and email is sent and then let the student pick there year and school. For all the schools ... find there gcse options let them pick with an option box where they can search there school and if there school isnt there they can add there subjects manually from a menu of all the subjects we offer." Steps under CURRENT STEPS. Decisions: school options come from the DfE's published 2024/25 GCSE entries per school (England only; no source lists every school's options); years offered: 9, 10, 11, other/resitting.


**The big goal.** The same kind of notes as the existing ones (summary, core sections, terms, mistakes, exam questions, worked examples, diagrams) for every spec point of the 15 most-entered GCSE subjects, for each board that offers them (AQA, Edexcel, OCR, Eduqas). Owner's choices on 2026-11-12:

- Gemini writes the notes in bulk in GitHub Actions; Claude builds the pipeline and the checks and fixes failures.
- Most popular subject first.
- PE replaces Art & Design.
- Combined Science reuses the separate-science notes, with triple-only parts marked.
- **Skip what already has notes:** AQA Biology 8461, AQA Chemistry 8462, AQA Physics 8463, AQA Geography 8035, Edexcel Maths 1MA1, Edexcel English Literature 1ET0, OCR Computer Science J277. Never rewrite or move those notes.

The spec codes below are a starting list. Check each against the board's own website, and record withdrawn or renamed specs here. Spec-point lists come from the official specification documents, read with WebFetch.

1. **J6 Sciences** (Combined, Biology, Chemistry, Physics):
   - Done: all separate sciences (Edexcel, OCR Gateway A, OCR Twenty First Century B); Combined Science Edexcel 1SC0 (17 Dec) and OCR J260 (18 Dec), both reusing the separate-science notes without triple-only points.
   - Blocked, needs the owner (see "Waiting on the owner"): AQA Trilogy 8464 (the AQA Physics list has no triple-only markers, and its Biology/Chemistry markers may be incomplete), OCR Gateway A J250 (the J247 Biology list has no triple-only markers), AQA Synergy 8465 (different layout, needs its own spec). Eduqas sciences are withdrawn.
   - Runs skip this job while it is blocked.
- **J3 step 2 (OCR J560 Foundation):** blocked until the owner attaches the spec PDF in a chat; then add `maths_ocr_f` and let the pipeline write its notes.
- Spec facts recorded while reading (2026-11-15): Eduqas GCSE Biology/Chemistry/Physics withdrawn, Eduqas French/Spanish discontinued 2025, OCR French/Spanish withdrawn 2017.

Each subject job is done when every listed spec's points are in the catalogue, every point has a note that passed QA, and the preview shows them.

## Ready for the owner's OK (on the preview, not live yet)

- [ ] J2 Note-writing pipeline: notes written by Gemini/Groq/OpenRouter in GitHub, every note checked (layout, depth, safe diagrams, no overlapping or cut-off labels) before it is saved; first 11 AQA Maths notes passed. Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/maths_aqa_f.0.0
- [ ] J2b Automatic pipeline: general engine runs any job on the same AI keys; notes job on it; custom jobs via JSON config; notes auto-publish to main; 186+ notes written and published so far. Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/maths_aqa_f.0.0
- [ ] J3 Maths: AQA 8300 (H+F), OCR J560 Higher, Eduqas (H+F), every point has a checked note; 5 notes spot-checked from their files on 18 Dec (the preview can't be opened from the nightly runs). OCR Foundation still waits for its PDF. Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/maths_aqa_h.3.4
- [ ] J4 English Language (AQA, Edexcel, OCR, Eduqas), J5 English Literature (AQA, OCR, Eduqas), J7 History (5 specs), J8 Geography (6), J9 Religious Studies (6), J10 French (AQA, Edexcel), J11 Spanish (AQA, Edexcel), J12 Computer Science (AQA, Edexcel, Eduqas), J13 PE (4): every point has a checked note. Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/englang_aqa.0.0
- [ ] J14 Business: AQA, Edexcel, OCR, Eduqas, every point has a checked note (last one, bus.2.3, written by Claude on 19 Dec). Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/bus.2.3
- [ ] J6 part: Combined Science Edexcel 1SC0 and OCR J260, showing the separate-science notes. Preview: https://gcse-spec-tracker-git-rebuild-boblasticart.vercel.app/notes/comb_ocrb.0.0

## AI keys for the note writer (owner fills in)

Add each key as a GitHub secret: repo **Settings → Secrets and variables → Actions → New repository secret**. Paste the name exactly as below, and the key as the value. Never paste a key into this file or anywhere else in the repo. Only add keys from your own accounts, **one account per company**: several accounts with the same company to get round its limits breaks its rules and can get the accounts blocked. Tick each line once added; runs use whichever keys exist.

- [x] `GEMINI_API_KEY`: Google AI Studio (aistudio.google.com → Get API key).
- [x] `OPENROUTER_API_KEY`: OpenRouter (openrouter.ai → Keys). Runs will use its free models.
- [x] `GROQ_API_KEY`: Groq (console.groq.com → API Keys), the key starting `gsk_`. Add **one** key only, from one account: two Groq accounts to double the limit breaks Groq's rules.
- Optional, any other company you have your own free account with (e.g. Mistral `MISTRAL_API_KEY`, Cohere `COHERE_API_KEY`, GitHub Models `GH_MODELS_TOKEN`): add it and a line here, and runs will use it too.

## Waiting on the owner

- **Spec PDFs, attached in a chat (nightly runs cannot read the exam boards' websites and must not fetch them any other way):** OCR J560 Maths (for the Foundation tier); AQA Combined Science Trilogy 8464 and Synergy 8465; OCR Gateway Combined Science A J250. Each one lets a run add that spec.
- Delete the leftover branch `ci-probe` on GitHub (optional, harmless).
- Delete the duplicate Vercel project `gcse-spec-tracker-ocwb` (optional).

## Rules (short)

1. **Lock.**
   - Start of a run: read Status. If RUN LOCK was set by another session less than 6 hours ago, stop at once without changing anything or messaging.
   - Otherwise set `RUN LOCK: running since <UTC time>, session <id>`, commit `Run lock: take` and push before any other work. If the push is rejected: fetch, re-read, and stop if someone else holds it.
2. **Empty queue.** If the Queue and "Ready for the owner's OK" are both empty, release the lock, disable this scheduled task (`list_triggers`, find "GCSE tracker rebuild", `update_trigger enabled=false`) and stop without messaging.
3. **Start a job.** Take the top job. Write its steps as `- [ ]` lines under CURRENT STEPS, set CURRENT JOB, then push.
4. **Steps.**
   - Work through the steps in order, and never redo a ticked step.
   - Tick a step only when its code is pushed to `rebuild` and GitHub Actions is green; push the tick at once.
   - If a ticked step's work is missing, untick it.
5. **Finish a job.** When every step is green:
   - remove the job from Queue;
   - add one line under "Ready for the owner's OK" with the preview link;
   - add one line to `docs/DONE.md` (date, job, CI link);
   - clear CURRENT JOB and CURRENT STEPS, push, and go on to the next job.
6. **Going live.**
   - Only when the owner says OK in a chat, or ticks `[x]` beside a line under "Ready for the owner's OK".
   - Then fast-forward `main` to `rebuild` (only if `main` is an ancestor and CI is green), push `main`, and remove those lines.
   - Never push to `main` otherwise.
   - **One standing exception (owner, in chat 2026-11-16): finished notes go live by themselves.** At the end of every run the pipeline copies only the note files (`content/notes/{spec}/{topic}.json`) to `main` and records that commit as merged into `rebuild` (`publishNotesLive` in scripts/pipeline/engine.ts; switch: `publish_live` in content/pipeline/jobs.json). Code, specs and every other file still need the owner's OK.
7. **Check the pipeline (every run).** The pipeline (docs/PIPELINE.md) runs itself daily at 08:23 UTC and retries its own failures. Read `content/pipeline/STATUS.md` first. Only step in when: no "Write notes" run has started in the last 26 hours (set `"run"` in `content/notes/run-request.json` to today's date and push); items are listed as stuck; or a model is wasting the allowance. Fix the cause (prompt, providers.json, checks, repairs), never by hand-writing notes.
8. **End of run.** Set RUN LOCK back to `none`, fill in LAST RUN ENDED and push. Then send the owner one short, friendly, jargon-free message saying what was done, what's next, and what they need to do.
