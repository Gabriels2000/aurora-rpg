import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {CREATURE_STUDY_IDS,CREATURE_EXERCISES,CREATURE_SECTOR,creatureStudyView,validCreatureStudy,creatureStudyAuthorized,applyCreatureStudyAction} from "./src/creature-study.js";
import {creatureLab,creaturePlan,creatureAccess,creatureStory} from "./test-creature-study-fixture.mjs";
import {historyStudyLayout} from "./src/history-study.js";
import {academicBlocked,academicPlan,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountCreatureStudy} from "./src/creature-study-world.js";
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const l=creatureLab,blocked=(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan);
assert(l&&l.actors.every(a=>!blocked(a.x,a.z)),JSON.stringify(l?.actors));
assert(blocked(l.desk.x,l.desk.z));assert(historyStudyLayout(creaturePlan).actors.every(a=>!blocked(a.x,a.z)));
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,CREATURE_SECTOR,academicStateFor(creatureAccess,creatureStory)),before=scene.meshes.length;
const world=mountCreatureStudy(scene,sector.root,creaturePlan);assert(world&&scene.meshes.length===before+14&&scene.lights.length===0);assert(world.layout.actors.length===4);
let p=emptyLessonProgress(),actions=0,wrong=0;
const act=(key,extra={})=>{const a=l.actors.find(a=>a.key===key);return applyCreatureStudyAction(p,{registered:true,events:creatureAccess.events,actorId:a.id,room:CREATURE_SECTOR,position:a,layout:l,isBlocked:blocked,...extra});};
assert(!act("observe").changed);
for(const [i,id] of CREATURE_STUDY_IDS.slice(0,8).entries()){
 const lesson=LESSONS.find(l=>l.id===id);for(const [n,s] of lesson.stages.entries()){if(n===7)break;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
 assert.equal(lessonPhysicalRequirement(p,id)?.kind,"creature-study");assert(!applyLessonAction(p,id,{type:"select",id:lesson.stages[7].correct}).changed);
 assert(!act("observe",{events:[]}).changed);assert(!act("observe",{room:"hall"}).changed);assert(!act("observe",{position:{x:0,z:0}}).changed);
 for(let n=0;n<7;n++){const v=creatureStudyView(p,id);if(v.done)break;
 const bad=act(v.next==="retreat"?"observe":"retreat");assert(!bad.ok&&!bad.changed);
 if(i===1)assert(v.model===1);
 let r;if(v.next==="record"){
 const ask=act("record");assert(ask.ok&&!ask.changed&&ask.choices.length===3);
 const invalid=act("record",{type:"submit",answer:"infer"});assert(!invalid.ok&&invalid.changed);p=invalid.progress;wrong++;
 r=act("record",{type:"submit",answer:CREATURE_EXERCISES[i].answers[(i===0||i===3)&&v.step===CREATURE_EXERCISES[i].route.length-1?1:0][0]});
 }else r=act(v.next);assert(r.ok&&r.changed,r.message);p=r.progress;actions++;world.refresh(p);assert.deepEqual(normalizeLessonProgress(p),p);assert(isValidLessonProgress(p));
 }
 assert(creatureStudyView(p,id).done&&!lessonPhysicalRequirement(p,id));const r=applyLessonAction(p,id,{type:"select",id:lesson.stages[7].correct});assert(r.ok,r.message);p=r.progress;
}
assert.equal(actions,40);assert.equal(wrong,10);assert.deepEqual(p.creatureStudy.steps,[5,4,5,6,5,5,5,5]);assert.equal(world.status().activeReplicas.length,1);const old={...p.creatureStudy,steps:[5,4,5]};assert(validCreatureStudy(old,p.records));assert(!validCreatureStudy({...p.creatureStudy,steps:[6,4,5]},p.records));assert(!creatureStudyAuthorized(p,[]));
const legacy=structuredClone(p);delete legacy.creatureStudy;assert(isValidLessonProgress(legacy)&&!lessonPhysicalRequirement(legacy,CREATURE_STUDY_IDS[0]));
const story={...creatureStory,academicAccess:creatureAccess,lessonProgress:p};delete story.prepared;const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:CREATURE_SECTOR,x:l.actors[0].x,z:l.actors[0].z};const bundle={format:"Aurora.1",records:[position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(bundle),bundle);assert.throws(()=>validatePortableJourney({...bundle,records:[position,{...story,academicAccess:undefined},wallet,null,null]}));
world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("CREATURE_STUDY_40_PHYSICAL_ACTIONS_10_WRONG_SAFE_REPLICA_PORTABLE_PASS",{actions,wrong});
