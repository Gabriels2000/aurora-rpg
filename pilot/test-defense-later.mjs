import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,lessonRecord,applyLessonAction,normalizeLessonProgress,isValidLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT,defenseLaterSpec,defenseContinuationView,applyDefenseContinuationAction} from "./src/defense-continuation.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {validatePortableJourney} from "./src/journey.js";
import {learnedQuickSpells} from "./src/quick-spells.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},sector="academic-floor-3";
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(sector,academicStateFromSave({...base,academicAccess:access},wallet)),blocked=(x,z)=>academicBlocked(sector,x,z,plan);
let p=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=10||l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=10)){
 for(const s of lesson.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,lesson.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}}
const prior=structuredClone(p),spells=()=>learnedQuickSpells({spellUnlocked:true,registered:true,lessonProgress:p,accessEvents:access.events}).map(x=>x.id),priorSpells=spells();
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("defense-later",scene),world=mountDefensePractice(scene,root,plan),layout=world.continuationLayout,tri=world.snapshot().triangles;
const ids=[DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT],report=[];
for(const id of ids){
 const l=LESSONS.find(l=>l.id===id),spec=defenseLaterSpec(id);
 for(let n=0;n<3;n++){const r=applyLessonAction(p,id,{type:"continue"});assert(r.ok);p=r.progress;}
 world.refresh(p);
 assert(!applyLessonAction(p,id,{type:"select",id:l.stages[3].correct}).ok);
 for(let i=0;i<3;i++){
  const view=defenseContinuationView(p,id),a=layout.actors.find(x=>x.id===view.next),task=spec.items[i],common={registered:true,events:access.events,actorId:a.id,room:sector,position:a,layout,isBlocked:blocked,spellUnlocked:true,settled:true};
  assert(!blocked(a.x,a.z)&&academicLocation(sector,a.x,a.z,plan).id==="sala_de_defesa");
  const act=extra=>applyDefenseContinuationAction(p,{...common,...extra});
  assert(!act({events:[]}).changed);assert(!act({room:"academic-floor-4"}).changed);assert(!act({position:{x:a.x+4,z:a.z}}).changed);
  const before=world.snapshot(),offer=act({});let result;
  if(task.pattern){assert(offer.gestureRequired&&!offer.changed);const wrong=act({type:"gesture",points:traceSample(task.pattern).reverse()});assert(!wrong.ok&&wrong.changed&&wrong.progress.defenseContinuation[spec.key]===p.defenseContinuation[spec.key]);p=wrong.progress;result=act({type:"gesture",points:traceSample(task.pattern)});}
  else if(task.kind==="select"){assert(offer.choices.length===3);const wrong=act({type:"classify",answer:"dissipate"});assert(!wrong.ok&&wrong.changed);p=wrong.progress;result=act({type:"classify",answer:"guard"});}
  else{if(task.kind==="check")assert(!act({settled:false}).changed);result=offer;}
  assert(result.ok&&result.changed,result.message);p=result.progress;world.refresh(p);world.animateBarrier(result,1000);
  if(["deflect","protect","interrupt"].includes(task.kind)){assert(!world.barrierSettled());world.update(1550);assert(world.snapshot().laterAnimating);if(task.kind==="deflect")assert.notDeepEqual(world.snapshot().laterPulse[task.fixture],before.laterPulse[task.fixture]);world.update(2200);assert(world.barrierSettled());}
  const state=world.snapshot();if(task.kind==="deflect")assert.equal(state.laterState[task.fixture],"deflected");if(task.kind==="protect")assert.equal(state.laterState[task.fixture],"protected");if(task.kind==="interrupt")assert.equal(state.laterState[task.fixture],"interrupted");
  if(id===DEFENSE_CIRCUIT&&i===1)assert.deepEqual(state.laterState,{demo:"protected",ward:"deflected"});
  assert.equal(state.triangles,tri);assert.equal(scene.lights.length,0);
  const copy=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert.deepEqual(copy,p);world.refresh(copy);assert.deepEqual(world.snapshot().laterState,state.laterState);
  report.push({lesson:id,step:i+1,task:task.kind,state:state.laterState});
  if(i===2)for(let n=5;n<7;n++){const r=applyLessonAction(p,id,{type:"continue"});assert(r.ok);p=r.progress;}
  const stage=i===2?7:3+i,r=applyLessonAction(p,id,{type:"select",id:l.stages[stage].correct});assert(r.ok,r.message);p=r.progress;world.refresh(p);
 }
 assert(lessonRecord(p,id).completed);assert(isValidLessonProgress(p));
}
for(const [id,r] of Object.entries(prior.records))assert.deepEqual(p.records[id],r);
assert.deepEqual(spells(),priorSpells);
const story={...base,academicAccess:access,lessonProgress:p};delete story.prepared;
const actor=layout.laterActors.at(-1),packet={format:"Aurora.1",records:[{version:1,room:sector,x:actor.x,z:actor.z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
let forged=structuredClone(p);delete forged.defenseContinuation.object;assert(!isValidLessonProgress(forged));const recovered=normalizeLessonProgress(forged);assert(lessonRecord(recovered,DEFENSE_DEFLECT).completed);assert.equal(recovered.records[DEFENSE_OBJECT].stage,3);assert(!recovered.records[DEFENSE_CIRCUIT]);
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_11_14_REAL_MODEL_DEFLECTION_PROTECTION_RECOVERY_CIRCUIT_12_ACTIONS_SAVE_PASS",JSON.stringify({report,triangles:tri,spells:priorSpells}));
