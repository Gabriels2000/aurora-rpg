import {recoverAstronomyS2} from "./src/year1-astronomy-exam.js";
import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS as A,ASTRONOMY_SECTOR,astronomyPracticeView,astronomyActors,applyAstronomyAction,validAstronomyPractice,astronomyPracticeAuthorized} from "./src/astronomy-practice.js";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {astronomyAccess,astronomyPlan,astronomyLab,astronomyStory,completeAstronomyFixture,astronomyS1Fixture} from "./test-astronomy-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
import {mountAstronomyPractice} from "./src/astronomy-practice-world.js";
import {paintLaterAstronomyChart} from "./src/astronomy-later-art.js";
import {validatePortableJourney} from "./src/journey.js";
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("observatory",scene),world=mountAstronomyPractice(scene,root,astronomyPlan),layout=astronomyLab;
const blocked=(x,z)=>academicBlocked(ASTRONOMY_SECTOR,x,z,astronomyPlan);assert(layout.actors.every(a=>!blocked(a.x,a.z)));assert.equal(scene.meshes.length,2);
let p=emptyLessonProgress(),actions=0,wrong=0,peak=0;const models=new Set();
function teach(id,final=false){const l=LESSONS.find(l=>l.id===id);assert.equal(l.teacher,"Isolde Ravenshade");for(const [n,s] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const item of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:item});assert(r.ok,r.message);p=r.progress;}}}
const act=(id,extra={})=>{const a=layout.actors.find(a=>a.id===id);return applyAstronomyAction(p,{registered:true,events:astronomyAccess.events,actorId:id,room:ASTRONOMY_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
for(const id of ASTRONOMY_IDS.slice(0,20)){teach(id);p=completeAstronomyFixture(p,id);teach(id,true);}
assert.deepEqual(p.astronomyPractice.steps,[4,5,4,5,5,5,5,5,5,5,5,5,5,6,6,5,5,5,6,5]);assert.equal(p.astronomyPractice.quarter,0);
const legacy=structuredClone(p),oldRecords=structuredClone(p.records);
assert(!applyLessonAction(p,ASTRONOMY_IDS[21],{type:"continue",id:"continue"}).changed);
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:ASTRONOMY_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};
const exam=await astronomyS1Fixture(p);
function portable(q=p){const story={...astronomyStory,actionDay:114,academicAccess:astronomyAccess,lessonProgress:q,narrativeProgress:exam};delete story.prepared;return {format:"Aurora.1",records:[position,story,wallet,null,null]};}
for(const [i,id] of ASTRONOMY_IDS.entries()){
 if(i<20)continue;teach(id);const l=LESSONS.find(l=>l.id===id),v0=astronomyPracticeView(p,id);assert.equal(v0.step,0);assert.equal(lessonPhysicalRequirement(p,id).kind,"astronomy");assert(!applyLessonAction(p,id,{type:"select",id:l.stages[7].correct}).changed);
 if(i===20)assert.equal(p.astronomyPractice.steps.length,i);
 for(const extra of [{registered:false},{events:[]},{room:"hall"},{position:{x:99,z:99}},{animating:true}])assert(!act(v0.next,extra).changed);
 world.refresh(p);assert(world.status().model);assert.equal(scene.meshes.length,3);models.add(world.status().model);
 // A wrong, physically accessible marker must not advance the receipt.
 const falseMarker=astronomyActors(layout,p).find(a=>a.id!==v0.next&&a.id!==A.return);assert(falseMarker);const miss=act(falseMarker.id);assert(miss.changed&&!miss.ok);p=miss.progress;wrong++;
 for(let n=0;n<v0.total;n++){
  const v=astronomyPracticeView(p,id);assert.equal(v.step,n);const r=act(v.next);assert(r.changed&&r.ok,r.message);p=r.progress;actions++;
  world.refresh(p);const status=world.status();assert.equal(scene.meshes.length,3);assert.equal(scene.lights.length,0);assert(status.modelTriangles>0&&status.modelTriangles<3000);peak=Math.max(peak,status.modelTriangles);models.add(status.model);
  assert.deepEqual(normalizeLessonProgress(p),p);assert(isValidLessonProgress(p));assert.deepEqual(validatePortableJourney(portable()),portable());
  assert.equal(p.astronomyPractice.steps.length,28);assert.equal(p.astronomyPractice.quarter,0);
 }
 assert(astronomyPracticeView(p,id).done);teach(id,true);assert.equal(p.records[id].stage,8);
}
assert.equal(actions,44);assert.equal(wrong,8);assert.equal(models.size,11);assert.deepEqual(p.astronomyPractice.steps,[4,5,4,5,5,5,5,5,5,5,5,5,5,6,6,5,5,5,6,5,5,6,5,5,5,6,6,6]);
assert.deepEqual(Object.fromEntries(Object.keys(oldRecords).map(k=>[k,p.records[k]])),oldRecords);
const packet=portable();assert(validatePortableJourney(packet));
assert.throws(()=>validatePortableJourney({...packet,records:[position,{...packet.records[1],actionDay:113},wallet,null,null]}));
assert.throws(()=>validatePortableJourney({...packet,records:[position,{...packet.records[1],narrativeProgress:undefined},wallet,null,null]}));
const forged=structuredClone(p);forged.astronomyPractice.steps[20]=0;assert(!isValidLessonProgress(forged));
const recovered=normalizeLessonProgress(forged);assert(isValidLessonProgress(recovered)&&recovered.records.y1_astronomia_20.stage===8&&recovered.records.y1_astronomia_21.stage===3&&!recovered.records.y1_astronomia_22);
const noExam=recoverAstronomyS2(p,undefined,{});assert(isValidLessonProgress(noExam)&&noExam.records.y1_astronomia_14.stage===8&&!noExam.records.y1_astronomia_15);
assert.equal(noExam.astronomyPractice.steps.length,14);
// Actual chart descriptor calls: six titles and distinct A/B/alignment states.
const labels=[];const context=new Proxy({}, {get(o,k){if(k==="fillText")return text=>labels.push(text);return o[k]??(()=>{});},set(o,k,v){o[k]=v;return true;}});
for(let i=20;i<28;i++){paintLaterAstronomyChart(context,i,0);paintLaterAstronomyChart(context,i,1);}
assert(labels.includes("PERCURSO GUIADO")&&labels.includes("B · AZUL O")&&labels.includes("ARO ALINHADO")&&labels.includes("GUIA G-25")&&labels.includes("ARCO DE ACHADOS")&&labels.includes("MAPA PESSOAL · CONFERIDO"));
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("ASTRONOMY_21_28_EIGHT_PHYSICAL_CHARTS_44_ACTIONS_8_WRONG_MODELS_LEGACY_STRICT_PORTABLE_PASS",{actions,wrong,peak,models:[...models]});
