import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {herbologyStory,herbologyAccess,herbologyLab} from "./test-herbology-practice-fixture.mjs";
import {HERBOLOGY_S2_MORE,s2MoreHerbologyBench} from "./src/herbology-s2-more-lessons.js";
import {renderS2MoreHerbologyModel} from "./src/herbology-s2-more-art.js";
import {HERBOLOGY_ACTORS as A,HERBOLOGY_PHYSICAL_IDS,herbologyActors,herbologyPracticeView,applyHerbologyAction} from "./src/herbology-practice.js";
import {makeGreenhouseGarden,gardenBlocked} from "./src/greenhouse-garden.js";
import {gardenExpansion} from "./src/garden-expansion.js";
import {gardenWalkRoute,gardenSegmentClear} from "./herbology-walk-route.mjs";
import {validatePortableJourney} from "./src/journey.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/lessons.json",import.meta.url),"utf8"));
let p=emptyLessonProgress();
for(const id of HERBOLOGY_PHYSICAL_IDS.slice(0,18)){const l=LESSONS.find(v=>v.id===id);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
const prefix=structuredClone(p);assert.equal(prefix.herbologyPractice.steps.length,18);assert.deepEqual(normalizeLessonProgress(prefix),prefix);
assert(!applyLessonAction(emptyLessonProgress(),HERBOLOGY_S2_MORE[0].id,{type:"continue"}).changed);
let observations=0;
for(const [i,spec] of HERBOLOGY_S2_MORE.entries()){
 const l=LESSONS.find(v=>v.id===spec.id),c=canon.lessons.find(v=>v.id===l.id);assert(c&&c.teacher===l.teacher&&c.activity.topic===l.title);assert.deepEqual(c.prerequisites,l.prerequisites);
 for(const s of l.stages.slice(0,7))for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}
 const route=spec.order.map(k=>A[spec.key+k]);let prev={x:-15,z:-4.67};for(const target of [...route.map(id=>herbologyLab.actors.find(a=>a.id===id)),{x:-15,z:-4.67}]){for(const q of gardenWalkRoute(prev,target)){assert(gardenSegmentClear(prev,q));prev=q;}}assert.deepEqual(new Set(herbologyActors(herbologyLab,p).map(a=>a.id)),new Set(route));
 const act=(id,extra={})=>{const actor=herbologyLab.actors.find(a=>a.id===id);return applyHerbologyAction(p,{registered:true,events:herbologyAccess.events,actorId:id,room:"garden",position:actor,layout:herbologyLab,isBlocked:gardenBlocked,...extra});};
 assert(!act(route[0],{registered:false}).changed);assert(!act(route[0],{events:[]}).changed);assert(!act(route[0],{room:"hall"}).changed);assert(!act(route[0],{position:{x:10,z:10}}).changed);assert(!act(route[0],{position:{...herbologyLab.actors.find(a=>a.id===route[0]),y:2}}).changed);
 assert(!applyLessonAction(p,l.id,{type:"select",id:"correct"}).changed);const early=act(route[2]);assert(early.changed&&!early.ok);p=early.progress;assert.equal(herbologyPracticeView(p,l.id).step,0);
 for(const [n,id] of route.entries()){
  if(n===3){const r=act(id);assert.equal(r.choices.length,3);const bad=act(id,{type:"submit",answer:"reject1"});assert(bad.changed&&!bad.ok);p=bad.progress;}
  const r=act(id,n===3?{type:"submit",answer:"compare"}:{});assert(r.changed&&r.ok,r.message);p=normalizeLessonProgress(JSON.parse(JSON.stringify(r.progress)));assert.equal(herbologyPracticeView(p,l.id).step,n+1);observations++;assert(isValidLessonProgress(p));
 }
 assert.equal(lessonPhysicalRequirement(p,l.id),null);const final=applyLessonAction(p,l.id,{type:"select",id:l.stages[7].correct});assert(final.ok&&final.completed);p=final.progress;
}
assert.equal(observations,24);assert.deepEqual(p.herbologyPractice.steps.slice(0,18),prefix.herbologyPractice.steps);assert.deepEqual(p.herbologyPractice.steps.slice(18),[4,4,4,4,4,4]);assert.deepEqual(Object.fromEntries(Object.keys(prefix.records).map(k=>[k,p.records[k]])),prefix.records);
const school={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:p};delete school.prepared;const packet={format:"Aurora.1",records:[{version:1,room:"garden",x:15,z:-14.5},school,{version:1,studentCoins:0,inventory:[],cutsceneCompleted:true},null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
const forged={...p,herbologyPractice:{...p.herbologyPractice,steps:p.herbologyPractice.steps.map((v,i)=>i===19?999:v)}};assert(!isValidLessonProgress(forged));assert.throws(()=>validatePortableJourney({...packet,records:[packet.records[0],{...school,lessonProgress:forged},...packet.records.slice(2)]}));
const repair=normalizeLessonProgress(forged);assert(isValidLessonProgress(repair));assert.deepEqual(repair.herbologyPractice.steps.slice(0,18),prefix.herbologyPractice.steps);assert.equal(repair.records.y1_herbologia_19.stage,8);assert.equal(repair.records.y1_herbologia_20.stage,7);assert(!repair.records.y1_herbologia_21&&!repair.records.y1_herbologia_22&&!repair.records.y1_herbologia_23&&!repair.records.y1_herbologia_24);
const signatures=[];
for(const spec of HERBOLOGY_S2_MORE){const f=gardenExpansion.fixtures.find(f=>s2MoreHerbologyBench(f)?.id===spec.id);assert(f);const all=[];
 for(const j of f.kind==="collection-pedestal"?[0,1,2]:[0,2,4]){const parts=[],capture=(kind)=>(m,...args)=>parts.push({kind,m,args});const materials=Object.fromEntries(["fern","leafLight","bloom","petal","stone","iron"].map(k=>[k,k]));assert(renderS2MoreHerbologyModel(f,j,{materials,box:capture("box"),cylinder:capture("cyl"),leaf:capture("leaf"),x:f.x,z:f.z+(j-1)*(f.d-.34)/2}));assert(parts.length>=2);all.push(parts.map(x=>[x.kind,x.m,x.args.slice(3)]));}
 assert.notDeepEqual(all[0],all[2]);signatures.push(JSON.stringify(all));
}
assert.equal(new Set(signatures).size,6);
const e=new NullEngine(),scene=new Scene(e),g=makeGreenhouseGarden(scene),meshes=g.root.getChildMeshes(false),triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);assert(meshes.length<=12&&triangles<40000);assert.equal(scene.lights.length,0);assert.equal(g.specimenStatus().count,4);g.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);e.dispose();
console.log("HERBOLOGY_19_24_CANON_SIX_PHYSICAL_MODEL_VARIANTS_TWENTY_FOUR_ACTIONS_ORDER_RETRY_PERMISSIONS_PREFIX_SAVE_GATE_PASS",JSON.stringify({observations,batches:meshes.length,triangles,preservedPrefix:prefix.herbologyPractice.steps}));
