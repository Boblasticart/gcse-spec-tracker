# Finished jobs

One line per finished job, newest at the bottom. Scheduled runs only append here; they don't need to read it.

- 2026-11-12: Rebuild milestones M0 to M12 finished and live at https://gcse-spec-tracker.vercel.app (full history: docs/archive/PLAN-rebuild.md).
- 2026-11-12: Phone layout fixes (header menu, stacked rows, smaller stat tiles) (commit 71d4271, live).
- 2026-11-13: J1 Choose your board, and many specs (catalogue, settings/boards, static per-topic notes). CI: https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/43346500167
- 2026-11-15: J2 Note-writing pipeline (QA gate, render check, multi-provider writer, Write notes workflow; 11-note test batch passed). CI: https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/43738058579
- 2026-12-18: J3 Maths (all but OCR J560 Foundation, which waits for its PDF), J4 English Language, J5 English Literature, J7 History, J8 Geography, J9 RS, J10 French, J11 Spanish, J12 Computer Science, J13 PE: every point has a checked note; listed for the owner's OK. Combined Science OCR J260 added (reusing J257/8/9 notes); e2e tests moved off bus.0.0 (now has a note). CI: https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/50201206624
- 2026-12-19: J14 Business finished (Claude wrote bus.2.3; 39/39 Edexcel). CI: https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/50423698081
- 2026-12-19: J15 sign-in for every page, welcome page (year, school search with DfE GCSE entries, subjects by hand), missing specs shown as not on the site yet; went live with J2-J14 and the J6 part. CI https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/50538664996
- 2026-12-19: Design polish (backdrop, page entrance, header logo, boards panel) on the preview. CI https://github.com/Boblasticart/gcse-spec-tracker/actions/runs/50542416809
