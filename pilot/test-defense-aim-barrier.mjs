import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode} from '@babylonjs/core';
import {academicPlan,academicBlocked,academicLocation} from './src/academic-sectors.js';
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from './src/academic-access.js';
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonRecord,isValidLessonProgress,normalizeLessonProgress} from './src/lesson-engine.js';
import {applyLessonAction as fixtureAction,traceSample} from './test-lesson-gesture-actions.mjs';
import {DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_REVIEW,applyDefenseContinuationAction,defenseContinuationView,defenseReviewView} from './src/defense-continuation.js';
import {mountDefensePractice} from './src/defense-practice-world.js';
import {planLote8Magic,canPresentLote8Magic} from './src/lote8-magic-intent.js';
import {learnedQuickSpells} from './src/quick-spells.js';
import {validatePortableJourney} from './src/journey.js';
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},sector='academic-floor-3';
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [['academic-floor-2','academic-info-orientacao_academica'],['academic-floor-4','academic-info-sala_de_magia_i']]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(sector,academicStateFromSave({...base,academicAccess:access},wallet)),blocked=(x,z)=>academicBlocked(sector,x,z,plan);assert(plan.rooms.find(r=>r.id==='arena_de_duelos').locked);
let progress=emptyLessonProgress();
function fixtureComplete(l){for(const stage of l.stages)for(const id of stage.type==='dialogue'?['continue']:stage.type==='choice'?[stage.correct]:stage.order){const r=fixtureAction(progress,l.id,{type:stage.type==='dialogue'?'continue':'select',id});assert(r.ok,l.id+' '+r.message);progress=r.progress;}}
for(const l of LESSONS.filter(l=>l.subjectId==='magia').slice(0,10))fixtureComplete(l);
for(const l of LESSONS.filter(l=>l.subjectId==='defesa_mistica').slice(0,6))fixtureComplete(l);
assert(lessonRecord(progress,'y1_defesa_mistica_06').completed);const original=structuredClone(progress),originalLearned=learnedQuickSpells({registered:true,spellUnlocked:true,lessonProgress:progress,accessEvents:access.events}).map(s=>s.id);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('defense',scene),world=mountDefensePractice(scene,root,plan),layout=world.continuationLayout;
assert(layout.aim.length===3&&layout.barriers.length===3);for(const a of [...layout.aim,...layout.barriers])assert(!blocked(a.x,a.z)&&academicLocation(sector,a.x,a.z,plan).id==='sala_de_defesa');
const action=(actor,extra={})=>applyDefenseContinuationAction(progress,{registered:true,events:access.events,actorId:actor.id,room:sector,position:{x:actor.x,y:0,z:actor.z},layout,isBlocked:blocked,spellUnlocked:true,yaw:actor.target?Math.atan2(actor.target.x-actor.x,actor.target.z-actor.z):0,settled:world.barrierSettled(),...extra});
const save=r=>{assert(r.ok&&r.changed,r.message);progress=r.progress;assert(isValidLessonProgress(progress));world.refresh(progress);};
const study=(id,expect=true)=>{const stage=LESSONS.find(l=>l.id===id).stages[lessonRecord(progress,id).stage],r=applyLessonAction(progress,id,{type:stage.type==='dialogue'?'continue':'select',id:stage.correct});if(expect)save(r);else assert(!r.changed);};
const theory=id=>{for(let i=0;i<3;i++)study(id);study(id,false);};
assert(!action(layout.aim[0],{type:'cast',spell:'lumen'}).changed);theory(DEFENSE_AIM);assert(world.snapshot().markVisible);assert.equal(world.continuationActors()[0].id,layout.aim[0].id);
for(const [i,a] of layout.aim.entries()){
 if(i===2){study(DEFENSE_AIM);study(DEFENSE_AIM);study(DEFENSE_AIM,false);}
 assert(!action(a,{events:[]}).changed);assert(!action(a,{position:{x:a.x+3,z:a.z,y:0}}).changed);assert(!action(a,{type:'cast',spell:'motus'}).changed);
 if(a.spell){
  assert(!action(a,{type:'cast',spell:a.spell,yaw:0}).changed);assert(!action(a,{type:'cast',spell:a.spell,yaw:Math.PI/2}).changed);assert(!action(a,{type:'cast',spell:a.spell,yaw:undefined}).changed);assert(!action(a,{type:'cast',spell:a.spell,spellUnlocked:false}).changed);assert(!action(a,{type:'cast',spell:a.spell,isBlocked:()=>true}).changed);
  const r=action(a,{type:'cast',spell:a.spell}),before=progress;assert(r.ok);const args={spell:a.spell,kind:'defense-inscription',state:{registered:true,spellUnlocked:true,lessonProgress:before,accessEvents:access.events},actor:a,authority:r,origin:{x:a.x,y:0,z:a.z},room:sector,isBlocked:blocked};const intent=planLote8Magic(args);assert(intent.ok,intent.message);assert(!canPresentLote8Magic(intent));assert(canPresentLote8Magic(intent,{committed:true}));assert(!planLote8Magic({...args,isBlocked:()=>true}).ok);save(r);world.animateInscription(before,progress,a.spell);assert(world.snapshot().inscriptionPending);world.syncInscriptionImpact({active:true,variant:a.spell,phase:'release'});assert(world.snapshot().inscriptionPending);world.syncInscriptionImpact({active:true,variant:a.spell,phase:'response'});assert(!world.snapshot().inscriptionPending);assert.equal(world.snapshot().inscriptionColors[a.fixture==='demo'?'a':'b'],a.spell==='lumen'?'#ffe89e':'#a9efff');
 }else{assert(!action(a,{type:'cast',spell:'clarus'}).changed);save(action(a));}
 assert.equal(defenseContinuationView(progress,DEFENSE_AIM).step,i+1);study(DEFENSE_AIM);if(i===0)study(DEFENSE_AIM,false);
}
assert(lessonRecord(progress,DEFENSE_AIM).completed);theory(DEFENSE_BARRIER);assert(!world.snapshot().barriers.demo.visible&&!world.snapshot().barriers.ward.visible);
for(const [i,a] of layout.barriers.entries()){
 if(i===2){study(DEFENSE_BARRIER);study(DEFENSE_BARRIER);study(DEFENSE_BARRIER,false);}
 assert(!action(a,{type:'cast',spell:'custodia_minor'}).changed);
 if(a.pattern){const request=action(a);assert(request.gestureRequired);const wrong=action(a,{type:'gesture',points:traceSample(a.pattern).reverse()});assert(wrong.changed&&!wrong.ok);progress=wrong.progress;world.refresh(progress);assert.equal(defenseContinuationView(progress,DEFENSE_BARRIER).step,i);
  const result=action(a,{type:'gesture',points:traceSample(a.pattern)});save(result);assert(result.barrierFormation===a.fixture);world.animateBarrier(result,1000);assert(world.snapshot().barrierAnimating);assert(world.snapshot().barriers[a.fixture].scale<.2);world.update(1450);assert(world.snapshot().barriers[a.fixture].scale>.4&&world.snapshot().barriers[a.fixture].scale<.7);world.update(1900);assert(world.barrierSettled());assert.equal(world.snapshot().barriers[a.fixture].scale,1);
 }else{assert(!action(a,{settled:false}).changed);assert(world.snapshot().barriers.demo.visible&&world.snapshot().barriers.ward.visible);save(action(a));}
 assert.equal(defenseContinuationView(progress,DEFENSE_BARRIER).step,i+1);study(DEFENSE_BARRIER);if(i===0)study(DEFENSE_BARRIER,false);
}
assert(lessonRecord(progress,DEFENSE_BARRIER).completed);assert(world.snapshot().barriers.demo.visible&&world.snapshot().barriers.ward.visible);assert(world.snapshot().neutralUnchanged);assert.deepEqual(progress.defensePractice,original.defensePractice);
for(const key of ['identify','stance','protection','lumen','clarus'])assert.equal(progress.defenseContinuation[key],original.defenseContinuation[key]);
assert.deepEqual(learnedQuickSpells({registered:true,spellUnlocked:true,lessonProgress:progress,accessEvents:access.events}).map(s=>s.id),originalLearned);assert(!progress.records.y1_defesa_mistica_09&&!progress.records.y1_defesa_mistica_10);
const story={...base,academicAccess:access,lessonProgress:progress};delete story.prepared;const pos={version:1,room:sector,x:layout.barriers[2].x,z:layout.barriers[2].z},portable={format:'Aurora.1',records:[pos,story,wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
for(const key of ['aim','barrier']){const malformed=structuredClone(progress);delete malformed.defenseContinuation[key];assert(!isValidLessonProgress(malformed));const recovered=normalizeLessonProgress(malformed);assert(lessonRecord(recovered,'y1_defesa_mistica_06').completed);assert(!lessonRecord(recovered,key==='aim'?DEFENSE_AIM:DEFENSE_BARRIER).completed);assert.equal(recovered.defenseContinuation.clarus,3);}
const masteredBefore=structuredClone(progress);assert(defenseReviewView(progress).ready);assert.equal(world.continuationActors()[0].id,layout.review[0].id);assert(!action(layout.review[1],{type:"cast",spell:"clarus"}).changed);
for(const [i,a] of layout.review.entries()){
 assert.equal(defenseReviewView(progress).step,i);assert(!action(a,{events:[]}).changed);
 if(a.spell){assert(!action(a,{type:"cast",spell:a.spell,yaw:0}).changed);assert(!action(a,{type:"cast",spell:a.spell==="lumen"?"clarus":"lumen"}).changed);
  const prior=progress,r=action(a,{type:"cast",spell:a.spell});const intent=planLote8Magic({spell:a.spell,kind:"defense-inscription",state:{registered:true,spellUnlocked:true,lessonProgress:prior,accessEvents:access.events},actor:a,authority:r,origin:{x:a.x,y:0,z:a.z},room:sector,isBlocked:blocked});assert(intent.ok,intent.message);save(r);world.animateInscription(prior,progress,a.spell);world.syncInscriptionImpact({active:true,variant:a.spell,phase:"response"});
 }else{assert(!action(a,{type:"cast",spell:"lumen"}).changed);save(action(a));}
 assert.equal(progress.defenseContinuation.review,i+1);assert.deepEqual(progress.records,masteredBefore.records);assert.deepEqual(normalizeLessonProgress(progress),progress);
}
assert(defenseReviewView(progress).done);assert.equal(world.snapshot().inscriptionColors.c,"#ffe89e");assert.equal(world.snapshot().inscriptionColors.a,"#a9efff");assert.equal(world.snapshot().inscriptionColors.b,"#766e5d");assert(!action(layout.review[0],{type:"cast",spell:"lumen"}).changed);assert.deepEqual(validatePortableJourney({...portable,records:[pos,{...story,lessonProgress:progress},...portable.records.slice(2)]}).records[1].lessonProgress,progress);
assert(!isValidLessonProgress({...progress,defenseContinuation:{...progress.defenseContinuation,barrier:0}}));
world.refresh(JSON.parse(JSON.stringify(progress)));assert(world.snapshot().barriers.demo.visible&&world.snapshot().barriers.ward.visible);assert(world.barrierSettled());assert(world.snapshot().triangles<5000&&world.snapshot().activeBatches<=10);assert.equal(scene.lights.length,0);console.log('DEFENSE_07_08_ACTUAL_AIM_DISTANCE_ORIENTATION_REAL_GLYPH_AND_BARRIER_GEOMETRY_PERSISTENCE_PASS',JSON.stringify({record:progress.defenseContinuation,learned:originalLearned,geometry:world.snapshot(),hp:100}));world.dispose();assert.equal(scene.meshes.length,0);engine.dispose();
