import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,lessonRecord,applyLessonAction,normalizeLessonProgress,isValidLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {DEFENSE_INTENSITY,defenseContinuationView,applyDefenseContinuationAction} from "./src/defense-continuation.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},sector="academic-floor-3";
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(sector,academicStateFromSave({...base,academicAccess:access},wallet)),blocked=(x,z)=>academicBlocked(sector,x,z,plan);
let p=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=10||l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=8)){
 for(const s of lesson.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,lesson.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}}
const exam=LESSONS.find(l=>l.id===DEFENSE_INTENSITY);
for(let i=0;i<3;i++){const r=applyLessonAction(p,exam.id,{type:"continue"});assert(r.ok);p=r.progress;}
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("defense-intensity",scene),world=mountDefensePractice(scene,root,plan),layout=world.continuationLayout;
assert(layout.intensity.every(a=>!blocked(a.x,a.z)&&academicLocation(sector,a.x,a.z,plan).id==="sala_de_defesa"));
world.refresh(p);
const action=(actor,extra={})=>applyDefenseContinuationAction(p,{registered:true,events:access.events,actorId:actor.id,room:sector,position:{x:actor.x,y:0,z:actor.z},layout,isBlocked:blocked,spellUnlocked:true,settled:world.barrierSettled(),...extra});
for(let n=0;n<2;n++){
 const a=layout.intensity[n],s=exam.stages[3+n];
 assert(!applyLessonAction(p,exam.id,{type:"select",id:s.correct}).changed);
 assert(!action(a,{events:[]}).changed);assert(!action(a,{position:{x:99,z:0}}).changed);
 const offer=action(a);assert(offer.intensityRequired);
 assert(!action(a,{type:"intensity",challengeReceipt:{spell:offer.station.spell}}).changed);
 const c=createPracticeChallenge(offer.station.spell),cfg=c.config;c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);
 c.beginCharge();c.advance(20);assert(!c.releaseCharge().ok);c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);
 const done=action(a,{type:"intensity",challengeReceipt:c.releaseCharge().receipt});assert(done.ok&&done.changed);p=done.progress;world.refresh(p);world.animateBarrier(done,1000);assert(!world.barrierSettled());world.update(1450);assert(world.snapshot().barriers[a.fixture].scale>0.1&&world.snapshot().barriers[a.fixture].scale<(n===0?.58:.86));world.update(1900);assert(world.barrierSettled());assert.equal(world.snapshot().barriers[a.fixture].scale,n===0?.58:.86);
 const theory=applyLessonAction(p,exam.id,{type:"select",id:s.correct});assert(theory.ok&&theory.changed);p=theory.progress;world.refresh(p);
}
for(let i=5;i<=6;i++){const r=applyLessonAction(p,exam.id,{type:"continue"});assert(r.ok);p=r.progress;}world.refresh(p);
assert(!applyLessonAction(p,exam.id,{type:"select",id:exam.stages[7].correct}).changed);
assert(!action(layout.intensity[2],{settled:false}).changed);
const last=action(layout.intensity[2]);assert(last.ok&&last.completed);p=last.progress;
const mastery=applyLessonAction(p,exam.id,{type:"select",id:exam.stages[7].correct});assert(mastery.ok&&mastery.completed);p=mastery.progress;
assert(lessonRecord(p,exam.id).completed);assert(isValidLessonProgress(p));assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(p))),p);
const story={...base,academicAccess:access,lessonProgress:p};delete story.prepared;const packet={format:"Aurora.1",records:[{version:1,room:sector,x:layout.intensity[2].x,z:layout.intensity[2].z},story,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_09_TWO_REAL_INTENSITY_CHALLENGES_DISTINCT_3D_BARRIER_SCALE_WRONG_RECEIPT_RELOAD_EXPORT_PASS");
