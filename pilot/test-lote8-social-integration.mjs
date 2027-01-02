// Run after applying the separate narrative/main integration diff (or equivalent merge).
import assert from "node:assert/strict";
import {emptyNarrativeProgress,narrativeFacts,applyContactAction,normalizeNarrativeProgress,narrativeView} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
let lessons=emptyLessonProgress();
for(const l of LESSONS.filter(l=>["y1_magia_01","y1_historia_01","y1_historia_02","y1_caligrafia_runica_01"].includes(l.id))){
 for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const r=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed,l.id);lessons=r.progress;
 }
}
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const actor={personId:"student-lyra",id:"school-citizen-student-lyra"};
const backup=(s)=>({format:"Aurora.1",records:[{version:1,room:"hall",x:0,z:-40},s,wallet,{version:1,hp:76,maxHp:100},null]});
// New physical History receipts require the same real orientation event as gameplay.
const orientation=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(orientation.changed);story.academicAccess=orientation.progress;
const facts=()=>narrativeFacts(story,wallet);
const met=applyContactAction(story.narrativeProgress,facts(),{type:"meet",personId:actor.personId,room:"hall"});
assert(met.changed);story.narrativeProgress=met.progress;
assert.deepEqual(validatePortableJourney(backup(story)),backup(story));
for(const [day,episode,choice] of [[2,"listen","listen"],[3,"study","compare-notes"],[4,"disagree","dismiss"],[5,"repair","apologize"],[6,"reflect","share-method"]]){
 story.actionDay=day;
 const a={type:"social-answer",actor,room:"hall",episode,choice};
 const r=applyContactAction(story.narrativeProgress,facts(),a);
 assert(r.changed,episode);story.narrativeProgress=r.progress;
 assert(!applyContactAction(story.narrativeProgress,facts(),a).changed);
 assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,facts()),story.narrativeProgress);
 assert.deepEqual(validatePortableJourney(JSON.parse(JSON.stringify(backup(story)))),backup(story));
}
assert.equal(narrativeView(story.narrativeProgress,facts()).contacts[0].relationship.tier,"confiança");
const malformed=structuredClone(story);malformed.narrativeProgress.contacts.memories[actor.personId].push({episode:"listen",choice:"listen",day:2,block:7});
assert.throws(()=>validatePortableJourney(backup(malformed)),/incompatível/);
const healed=normalizeNarrativeProgress(malformed.narrativeProgress,facts());
assert.deepEqual(healed.contacts,{version:1,met:[actor.personId]});
assert.deepEqual(healed.guardian,story.narrativeProgress.guardian);
console.log("LOTE8_SOCIAL_NARRATIVE_V2_PORTABLE_ROUNDTRIP_NO_DUPLICATION_AND_LOCAL_RECOVERY_PASS");
