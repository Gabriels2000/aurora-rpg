// Explicit integration fixture, not an assertion of a complete player
// playthrough. Reuse records earned by all 20 separate engine tests.
import assert from 'node:assert/strict';
import {DEFENSE_S2_SPEC} from './src/year1-defense-final.js';
import {reflectionFixture} from './reflection-fixture.mjs';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from './src/narrative-engine.js';
import {YEAR1_SCOPE} from './src/year1-coverage.js';
import {year1Report,year1DepartureCoherent,year1DepartureDone,year1DepartureAction,YEAR1_DEPARTURE_ANCHORS} from './src/year1-departure.js';
import {closureExamFixture as magicS2,closureMagicFixture as magic} from './test-magic-semester-exam-s2.mjs';
import {closureExamFixture as historyS1} from './test-history-semester-exam.mjs';
import {closureExamFixture as historyS2} from './test-history-s2-exam.mjs';
import {closureExamFixture as herbS1} from './test-herbology-semester-exam.mjs';
import {closureExamFixture as herbS2} from './test-herbology-s2-exam.mjs';
import {closureExamFixture as defenseS1} from './test-defense-semester-exam.mjs';
import {closureExamFixture as defenseS2} from './test-defense-final.mjs';
import {closureExamFixture as potionS1} from './test-potion-semester-exam.mjs';
import {closureExamFixture as potionS2} from './test-potion-s2-exam.mjs';
import {closureExamFixture as creatureS1} from './test-creature-semester-exam.mjs';
import {closureExamFixture as creatureS2} from './test-creature-final.mjs';
import {closureExamFixture as astroS1} from './test-astronomy-semester-exam.mjs';
import {closureExamFixture as astroS2} from './test-astronomy-s2-exam.mjs';
import {closureExamFixture as musicS1} from './test-rhythm-semester-exam.mjs';
import {closureExamFixture as musicS2} from './test-rhythm-s2-semester-exam.mjs';
import {closureExamFixture as runicS1} from './test-runic-semester-exam.mjs';
import {closureExamFixture as runicS2} from './test-runic-semester-exam-s2.mjs';
import {closureExamFixture as transS1} from './test-transfiguration-semester-exam.mjs';
import {closureExamFixture as transS2} from './test-transfiguration-s2-semester-exam.mjs';
const base=reflectionFixture(),f={...narrativeFacts(base.story,base.wallet),actionDay:219,completedLessonIds:YEAR1_SCOPE.flatMap(s=>s.semesters.flat()),practiceLessons:magic.practiceLessons};
let p={...base.story.narrativeProgress,spellPractice:magic.spellPractice,castleMagic:magic.castleMagic,
 semesterMagicExam:magic.s1,semesterMagicExamS2:magicS2,semesterHistoryExam:historyS1,semesterHistoryS2Exam:historyS2,
 semesterHerbologyExam:herbS1,semesterHerbologyS2Exam:herbS2,semesterDefenseExam:defenseS1,semesterDefenseFinal:defenseS2,
 semesterPotionExam:potionS1,semesterPotionS2Exam:potionS2,semesterCreatureExam:creatureS1,semesterCreatureFinal:creatureS2,
 semesterAstronomyExam:astroS1,semesterAstronomyS2Exam:astroS2,semesterRhythmExam:musicS1,semesterRhythmS2Exam:musicS2,
 semesterRunicExam:runicS1,semesterRunicExamS2:runicS2,semesterTransfigurationExam:transS1,semesterTransfigurationS2Exam:transS2};
let report=year1Report(p,f);
console.log("CLOSURE_EXAM_FIXTURE_GRADE_COUNTS",report.rows.map(r=>[r.id,r.s1?.total,r.s2?.total]),report.storyReady,report.calendarReady);
assert.equal(report.completedLessons,280);assert.equal(report.exams,20);assert(report.ready);assert(narrativeProgressCoherent(p,f));
const low={...defenseS2,attempt:1,answers:DEFENSE_S2_SPEC.questions.map(q=>q.options.find(o=>o.id!==q.correct).id),errors:[10,10,10]};delete low.previousBest;
const failing=year1Report({...p,semesterDefenseFinal:low},f);assert.equal(failing.exams,20);assert.equal(failing.rows.find(r=>r.id==="defesa_mistica").examAverage,50);assert.equal(failing.ready,false);
const [coord,director]=YEAR1_DEPARTURE_ANCHORS;
const act=(a,type='confirm',position={x:a.x,z:a.z,y:0},isBlocked=()=>false)=>year1DepartureAction(p,f,{actor:a.actor,room:a.room,type,choice:a.actor,position,isBlocked});
assert(!act(director).changed);assert(!act(coord,'confirm',{x:99,z:99}).handled);assert(!act(coord,'confirm',coord,()=>true).handled);
assert(act(coord,'interact').prompt);assert(!p.year1Departure);
let r=act(coord);assert(r.changed&&!r.completed);p={...p,year1Departure:r.record};assert(narrativeProgressCoherent(p,f));assert(!year1DepartureDone(p,f));assert(!act(coord).changed);
assert(act(director,'interact').prompt);r=act(director);assert(r.changed&&r.completed);p={...p,year1Departure:r.record};
assert(year1DepartureDone(p,f));assert(!act(director).changed);assert(narrativeProgressCoherent(p,f));
assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(p)),f).year1Departure,p.year1Departure);
assert(!year1DepartureCoherent(p.year1Departure,{...p,semesterPotionS2Exam:undefined},f));
assert(!year1DepartureCoherent(p.year1Departure,p,{...f,actionDay:218}));
assert(!year1DepartureCoherent(p.year1Departure,p,{...f,completedLessonIds:f.completedLessonIds.slice(1)}));
assert(!normalizeNarrativeProgress({...p,semesterPotionS2Exam:undefined},f).year1Departure);
const completed=narrativeView(p,f);assert(completed.chapters.at(-1).main.find(m=>m.id==='y1_ch12_departure').status==='complete');assert.equal(completed.completedChapters,12);
assert(!Object.hasOwn(p.year1Departure,'year2'));
console.log('YEAR1_CLOSURE_ALL_20_ENGINE_RECORDS_280_LESSON_FIXTURE_PHYSICAL_TWO_ANCHORS_SAVE_REPLAY_NO_YEAR2_PASS');
export const closureYear1Fixture={progress:structuredClone(p),facts:structuredClone(f),baseStory:structuredClone(base.story),wallet:structuredClone(base.wallet)};
