import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3,VertexBuffer} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {bookTrialLayout,createBookTrial,mountBookTrial,BOOK_DAMAGE,BOOK_RESISTANCE,bookTrialEligible,bookTrialCoherent} from "./src/lote8-book-trial.js";
import {applyCommittedGameplayDamage} from "./src/lote8-health-recovery.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {narrativeFacts,emptyNarrativeProgress,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {planLote8Magic,canPresentLote8Magic} from "./src/lote8-magic-intent.js";
import {validatePortableJourney} from "./src/journey.js";
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...story,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
let progress=emptyLessonProgress();for(const lesson of LESSONS.filter(l=>l.subjectId==="magia").slice(0,7))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
story={...story,academicAccess:access,lessonProgress:progress};const facts=narrativeFacts(story,wallet),practice={version:1,completed:["ventus"]};
assert(bookTrialEligible(practice,facts));assert(!bookTrialEligible(undefined,facts));assert(!bookTrialEligible(practice,{...facts,accessEvents:[]}));
const plan=academicPlan("academic-floor-3",academicStateFromSave(story,wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),layout=bookTrialLayout(plan,blocked);assert(layout);assert.equal(academicLocation(plan.id,layout.actor.x,layout.actor.z,plan).id,"patio_de_treinamento");assert(plan.rooms.find(r=>r.id==="arena_de_duelos").locked);
let hp={hp:100,maxHp:100},hits=0;const receipts=[];const hit=r=>{receipts.push(r);hits++;const result=applyCommittedGameplayDamage(hp,r,next=>{hp=next;return true;});return result.changed;};
const trial=createBookTrial(layout,{blocked,onHit:hit});
const center=new Vector3(layout.center.x,0,layout.center.z),side={x:center.x+1.8,z:center.z};assert(!trial.start(layout.actor,false));assert(trial.start(layout.actor,true));assert(!trial.start(layout.actor,true));
for(let i=0;i<20;i++)trial.update(layout.actor,.05,true);assert.equal(trial.snapshot().phase,"await-entry");
trial.update(center,.05);for(let i=0;i<20&&trial.snapshot().phase!=="warning";i++)trial.update(center,.05);
assert.equal(trial.snapshot().phase,"warning");assert(Number.isFinite(trial.snapshot().destination.x)&&Number.isFinite(trial.snapshot().destination.z));assert.equal(hp.hp,100);
for(let i=0;i<30;i++)trial.update(center,.05,true,true);assert.equal(trial.snapshot().phase,"warning");
for(let i=0;i<60&&trial.snapshot().phase!=="recover";i++)trial.update(center,.05);
assert.equal(hp.hp,100-BOOK_DAMAGE);assert.equal(hits,1);assert(!applyCommittedGameplayDamage(hp,receipts[0],()=>true).changed);
trial.cancel();assert(trial.start(layout.actor,true));trial.update(center,.05);for(let i=0;i<20&&trial.snapshot().phase!=="warning";i++)trial.update(center,.05);
for(let i=0;i<60&&trial.snapshot().phase!=="recover";i++)trial.update(side,.05);
assert.equal(trial.snapshot().hitResult,"evaded");assert.equal(hits,1);
const e=new NullEngine(),s=new Scene(e),root=new TransformNode("trial",s),real=mountBookTrial(s,root,layout,{blocked,onHit:hit});assert(real.start(layout.actor,true));const art=s.meshes.filter(m=>m.parent?.name?.startsWith("Livro · folha"));assert.equal(art.length,2);
for(const m of art){const c=m.getVerticesData(VertexBuffer.ColorKind),colors=new Set();for(let i=0;i<c.length;i+=4)colors.add(c.slice(i,i+3).join(","));assert(colors.size>20);assert(m.getVerticesData(VertexBuffer.NormalKind).every(Number.isFinite));assert(!m.isPickable);}
assert.equal(s.textures.length,0);real.update(center,.05);assert.equal(real.snapshot().phase,"approach");
const state={registered:true,spellUnlocked:true,accessEvents:access.events,lessonProgress:progress,spellPractice:practice};let record;
for(let i=0;i<BOOK_RESISTANCE;i++){
 assert(!real.prepareCast(center,"motus",true).changed);assert(!real.prepareCast(center,"ventus",false).changed);assert(!real.prepareCast(layout.actor,"ventus",true).changed);
 const r=real.prepareCast(center,"ventus",true);assert(r.changed,r.message);const intent=planLote8Magic({spell:"ventus",kind:"book-training",state,room:plan.id,origin:{x:center.x,y:0,z:center.z},actor:r.target,authority:r,isBlocked:blocked});assert(intent.ok,JSON.stringify(intent));assert(!canPresentLote8Magic(intent));assert(canPresentLote8Magic(intent,{committed:true}));
 assert(!planLote8Magic({spell:"ventus",kind:"book-training",state:{...state,spellPractice:undefined},room:plan.id,origin:{x:center.x,y:0,z:center.z},actor:r.target,authority:r,isBlocked:blocked}).ok);
 assert(!planLote8Magic({spell:"ventus",kind:"book-training",state,room:plan.id,origin:{x:center.x,y:0,z:center.z},actor:r.target,authority:r,isBlocked:()=>true}).ok);
 assert(real.commitCast(r));assert(!real.commitCast(r));record=r.record;assert.equal(real.snapshot().visualRemaining,BOOK_RESISTANCE-i);
 real.syncImpact({active:true,variant:"ventus",phase:"release"});assert.equal(real.snapshot().visualRemaining,BOOK_RESISTANCE-i);
 real.syncImpact({active:true,variant:"ventus",phase:"response"});assert.equal(real.snapshot().visualRemaining,BOOK_RESISTANCE-i-1);
 if(i===0){const anchor=real.targetActor().target;for(let j=0;j<5;j++)real.update(center,.05);assert(s.getTransformNodeByName("Livro · eixo articulado").rotation.x<-.08);assert.deepEqual(real.targetActor().target,anchor,"Visual recoil must not move the actual impact anchor");}
}
assert.equal(real.snapshot().phase,"complete");assert(!real.start(layout.actor,true,record));assert.equal(record.remaining,0);
assert(bookTrialCoherent(record,practice,facts));assert(!bookTrialCoherent(record,undefined,facts));
const narrative={...emptyNarrativeProgress(),spellPractice:practice,bookTrial:record};assert(narrativeProgressCoherent(narrative,facts));assert.deepEqual(normalizeNarrativeProgress(narrative,facts).bookTrial,record);
const broken={...narrative,bookTrial:{version:1,remaining:-1}};assert(!narrativeProgressCoherent(broken,facts));assert(!normalizeNarrativeProgress(broken,facts).bookTrial);
story={...story,narrativeProgress:narrative};const portable={format:"Aurora.1",records:[{version:1,room:plan.id,x:center.x,z:center.z},story,wallet,{version:1,...hp},null]};assert.deepEqual(validatePortableJourney(portable),portable);
const resume=mountBookTrial(s,root,layout,{blocked,initialRecord:{version:1,remaining:1}});assert.equal(resume.snapshot().remaining,1);assert(!resume.snapshot().active);assert(resume.start(layout.actor,true,{version:1,remaining:1}));assert.equal(resume.snapshot().remaining,1);resume.cancel();resume.dispose();
const model=real.snapshot();assert(model.triangles<600&&model.batches===3);assert.equal(s.lights.length,0);real.dispose();assert.equal(s.meshes.length,0);assert.equal(s.materials.length,0);e.dispose();
console.log("BOOK_TRIAL_ANNOUNCED_CONTACT_DODGE_LEARNED_VENTUS_THREE_REAL_HITS_PORTABLE_PASS",JSON.stringify({layout,damage:BOOK_DAMAGE,hp,hits,record,triangles:model.triangles,batches:model.batches}));
