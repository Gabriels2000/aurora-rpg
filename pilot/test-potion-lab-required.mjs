import assert from "node:assert/strict";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonPhysicalRequirement,lessonRecord,isValidLessonProgress} from "./src/lesson-engine.js";
import {completePotionLabFixture} from "./test-potion-lab-fixture.mjs";
const l=LESSONS.find(l=>l.id==="y1_pocoes_01");let p=emptyLessonProgress();
for(const s of l.stages.slice(0,7))for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);p=r.progress;}
assert.equal(lessonRecord(p,l.id).stage,7);assert(lessonPhysicalRequirement(p,l.id));
const attempt=applyLessonAction(p,l.id,{type:"select",id:l.stages[7].order[0]});assert(!attempt.changed&&!attempt.ok);assert.deepEqual(attempt.progress,p);
const paused=structuredClone(p);paused.records[l.id].step=1;assert(isValidLessonProgress(paused)&&lessonPhysicalRequirement(paused,l.id));
const verified=completePotionLabFixture(p);assert(!lessonPhysicalRequirement(verified,l.id));assert.equal(lessonRecord(verified,l.id).stage,7);p=verified;
for(const id of l.stages[7].order){const r=applyLessonAction(p,l.id,{type:"select",id});assert(r.ok);p=r.progress;}
assert(lessonRecord(p,l.id).completed);assert.equal(p.potionPractice.step,6);
const legacy=structuredClone(p);delete legacy.potionPractice;assert(isValidLessonProgress(legacy));assert(!lessonPhysicalRequirement(legacy,l.id));assert(applyLessonAction(legacy,l.id,{type:"select",id:"pause"}).completed);
assert(!lessonPhysicalRequirement(p,"y1_historia_01"));
console.log("POTION_LAB_REQUIRED_NO_MENU_ONLY_MASTERY_LEGACY_COMPATIBILITY_PASS");
