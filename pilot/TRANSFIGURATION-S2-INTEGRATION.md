# Transfiguração — second-semester module integration

Local module and NullEngine evidence only; this branch intentionally does not
alter the shared main/narrative/UI code, deploy or run Chromium.

## API and persisted key

- `src/year1-transfiguration-s2-exam.js`: canonical ID `y1_transfiguracao_s2_exam`.
- `TRANSFIG_S2_SPEC.scope`: verified 15–28, teacher Eveline Thorne, week 31.
- Record key recommended: `narrativeProgress.semesterTransfigurationS2Exam`.
- `validTransfigurationS2ExamShape(record)`, and
  `validTransfigurationS2Exam(record,facts,s1Record)`.
- `cloneTransfigurationS2Exam(record,facts,s1Record)`,
  `transfigurationS2ExamGrade(record,facts,s1Record)`,
  `transfigurationS2ExamView(record,facts,s1Record)`.
- `transfigurationS2ExamTeacherAction(record,facts,s1Record,context)`;
  context exactly like S1 (confirmed actual teacher, room, subject, action,
  question/answer).
- `transfigurationS2ExamPracticeAction(record,facts,s1Record,context)`;
  context exactly like S1 (real actor ID, current room and position, real layout,
  collision callback, busy flag, optional gesture samples).
- S1 prerequisite is validated using actual S1 exam grade/record, not a number
  supplied externally. A submitted S1 grade may be retained while recovering;
  forbid **two concurrent unfinished attempts** in shared narrative and UI.

## Integration steps (not performed on this branch)

1. Add S2 shape validation to `isValidNarrativeProgress`, coherence validation
   `validTransfigurationS2Exam(p.semesterTransfigurationS2Exam,facts,p.semesterTransfigurationExam)`
   and reject both exam fields simultaneously `submitted===false`. Preserve
   all other subject conditions. In both recovery/salvage branches and final
   clone, validate and preserve S2 independently; reject corrupt dependency.
2. In main's school-teacher dispatch, require actual Eveline at the canonical
   scheduled site. Prefer an existing unfinished assessment, otherwise offer
   S2 from week31 only when available. Give access to both grade histories and
   recovery via S1/S2 tabs. Never let another active assessment be started.
   Do not change the student's normal lesson or permission logic.
3. For the physical lab, choose only the active assessment; invoke the correct
   module and save the corresponding narrative field before applying visual
   operations. Send the **returned** `pattern` to the existing gesture UI,
   never force the historical S1 precision pattern for S2. Validate the exact
   gesture via the appropriate module after the draw. Preserve collision and
   busy checks. S2 uses already existing `large-hex` and
   `elongated-circle` profiles from the 21–28 patch. On load/sector entry,
   refresh the lab from the active exam's `view.visual`. After a case is
   finished, apply the returned neutral view. Preserve the existing S1 path.
4. Add the grade to academic snapshot as `semesterTransfigurationS2Grade`.
   Feed the aggregate Year1 coverage S2 map under `transfiguracao`, report
   actual implemented S2 count and add a distinct grade entry in the grimório.
   Do not change the canonical 20-total exam count or substitute the S1 grade.
5. Integrate actual portable-journey tests: valid S1 + valid S2 round-trip,
   reject missing S1/early week/forged or two simultaneous active attempts;
   verify legacy saves still restore.
6. Browser test after integration (not run): use an authorized structural
   checkpoint replaying all 28 lesson actions and S1 exam via existing fixture;
   use calendar engine and actual teaching site in week31 (unit located day214,
   block2 and day218, block6). Move via real joystick, engage teacher, start
   S2, four theory questions, all 36 physical interactions and six verified
   gestures (wrong retry must not advance), save/reload mid-case, physically
   return to teacher, submit 40/60, retry and preserve best, export/import.
   Capture classic/near camera during actual geometry transformations;
   enforce unchanged tri/material/light/draw gates. This is not a browser
   assertion yet; prior unit checks exercise actual NullEngine geometry and
   serialized module records.

## Evidence

- `node test-transfiguration-semester-exam.mjs` — S1 unchanged, 50 physical
  actions over two attempts, 86→100 and previous portable journey pass.
- `node test-transfiguration-s2-semester-exam.mjs` — S2 implementation,
  72 physical actions over two attempts, grade 86→100, 6 transformations per
  attempt, proof of genuinely unequal ellipse axes → circular correction,
  larger hexagonal profile and simultaneous A/B/D transformations,
  wrong actor/gesture, missing S1, early week, wrong room/range/teaching,
  busy state, serialized record/clone and forged record rejection.
- No new draw calls, geometry indices, scene resources, lights, permissions,
  or audio. Browser/combined portable S2 integration remain pending.
