// A validated checkpoint before the first return marker. Only this chapter's
// preceding state is an explicit fixture; all five trail markers remain undone.
import assert from "node:assert/strict";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {RESEARCH_RUNES,emptyResearch} from "./src/research-engine.js";
import {BOTANY_STEPS} from "./src/botany-investigation.js";
import {HISTORY_STEPS} from "./src/history-investigation.js";
import {TRANSLATION_SEQUENCE} from "./src/rune-translation.js";
import {validatePortableJourney} from "./src/journey.js";
export function trailFixture(){
 const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:12,arrivalDayClosed:true};
 const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1},{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
 let access=emptyAcademicAccess();
 for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed);access=r.progress;}
 let lessons=emptyLessonProgress();
 for(const l of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_historia_02","y1_herbologia_01","y1_herbologia_02","y1_caligrafia_runica_01","y1_caligrafia_runica_02","y1_caligrafia_runica_03"].includes(l.id))){
  for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);lessons=r.progress;}
 }
 const story={...base,academicAccess:access,lessonProgress:lessons,narrativeProgress:{version:1,guardian:{accepted:true,reported:true},
  research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true,night:"observed",seal:false},
  botany:{version:1,evidence:BOTANY_STEPS.map(s=>s.id)},historyInvestigation:{version:1,evidence:HISTORY_STEPS.map(s=>s.id)},
  runicReview:{version:1,observed:true,verified:true},translation:{version:1,solved:[...TRANSLATION_SEQUENCE]},castleReview:{version:1,evidence:["service-route","entrance-inspected"]}}};
 const position={version:1,room:"academic-basement",x:0,z:5.9};
 const file={format:"Aurora.1",records:[position,story,wallet,{version:1,hp:100,maxHp:100},null]};
 assert.deepEqual(validatePortableJourney(structuredClone(file)),file);
 return {story,wallet,position,file,state:academicStateFromSave(story,wallet)};
}
