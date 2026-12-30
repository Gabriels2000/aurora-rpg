import assert from 'node:assert/strict';
import {NullEngine,Scene} from '@babylonjs/core';
import {readFileSync} from 'node:fs';
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from './src/lesson-engine.js';
import {HERBOLOGY_IDS,HERBOLOGY_PHYSICAL_IDS,HERBOLOGY_ACTORS as A,herbologyPracticeView,herbologyActors,applyHerbologyAction,validHerbologyPractice} from './src/herbology-practice.js';
import {herbologyTeachingArt} from './src/herbology-teaching-art.js';
import {herbologyStory,herbologyAccess,herbologyLab,completeHerbologyFixture} from './test-herbology-practice-fixture.mjs';
import {greenhousePlanters,gardenBlocked,makeGreenhouseGarden} from './src/greenhouse-garden.js';
import {validatePortableJourney} from './src/journey.js';
const canon=JSON.parse(readFileSync(new URL('./data/year1/lessons.json',import.meta.url)));
let p=emptyLessonProgress();
const lesson=(id,end=7)=>{
 const l=LESSONS.find(l=>l.id===id),c=canon.lessons.find(x=>x.id===id);
 assert.equal(l.title,c.activity.topic);assert.equal(l.teacher,c.teacher);assert.deepEqual(l.prerequisites,c.prerequisites);
 for(let n=p.records[id]?.stage??0;n<end;n++){
  const s=l.stages[n];for(const a of s.type==='dialogue'?['continue']:s.type==='choice'?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==='dialogue'?'continue':'select',id:a});assert(r.ok,r.message);p=r.progress;}
 }
};
const action=(id,over={})=>{const a=herbologyLab.actors.find(a=>a.id===id);return applyHerbologyAction(p,{registered:true,events:herbologyAccess.events,actorId:id,room:'garden',position:a,layout:herbologyLab,isBlocked:gardenBlocked,...over});};
for(const id of HERBOLOGY_IDS){lesson(id);p=completeHerbologyFixture(p,id);lesson(id,8);}
assert.deepEqual(p.herbologyPractice.steps,[6,5]);const legacy=structuredClone(p);assert.deepEqual(normalizeLessonProgress(legacy),legacy);
const id3=HERBOLOGY_PHYSICAL_IDS[2],id4=HERBOLOGY_PHYSICAL_IDS[3];
assert(!applyLessonAction(p,id4,{type:'continue'}).changed);
for(const [i,id] of [id3,id4].entries()){
  lesson(id);assert(lessonPhysicalRequirement(p,id)?.kind==='herbology');
  const route=i===0?[A.foliageA,A.foliageB,A.foliageUnknown,A.foliageRecord]:[A.lilyReference,A.lily,A.lilyIncomplete,A.lilyRecord];
  assert.deepEqual(herbologyActors(herbologyLab,p).map(a=>a.id).sort(),[...route].sort());
  assert(!action(route[0],{events:[]}).changed);assert(!action(route[0],{registered:false}).changed);assert(!action(route[0],{room:'hall'}).changed);assert(!action(route[0],{position:{x:0,z:0}}).changed);assert(!action(route[0],{position:{...herbologyLab.actors.find(a=>a.id===route[0]),y:2}}).changed);
  const wrong=action(route[1]);assert(wrong.changed&&!wrong.ok);p=wrong.progress;assert.equal(herbologyPracticeView(p,id).step,0);
  const final=LESSONS.find(l=>l.id===id).stages[7];assert(!applyLessonAction(p,id,{type:'select',id:final.correct}).changed);
  for(const [j,actor] of route.entries()){
    if(j===3){const ask=action(actor);assert(ask.choices?.length===3&&!ask.changed);const bad=action(actor,{type:'submit',answer:i===0?'shape':'property'});assert(bad.changed&&!bad.ok);p=bad.progress;}
    const r=action(actor,j===3?{type:'submit',answer:i===0?'compare':'observe'}:{});assert(r.ok&&r.changed,r.message);p=r.progress;assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert.equal(herbologyPracticeView(p,id).step,j+1);
  }
  assert(herbologyPracticeView(p,id).done);lesson(id,8);
}
assert.deepEqual(p.herbologyPractice.steps,[6,5,4,4]);assert.equal(p.herbologyPractice.mistakes,4);assert(HERBOLOGY_PHYSICAL_IDS.slice(0,4).every(id=>p.records[id].stage===8));
const prior=structuredClone(p);prior.herbologyPractice.steps=prior.herbologyPractice.steps.slice(0,2);assert(isValidLessonProgress(prior),'old earned mastery stays valid');
assert(!validHerbologyPractice({...p.herbologyPractice,steps:[6,5,5,4]},p.records));assert(!validHerbologyPractice({...p.herbologyPractice,steps:[6,5,4]},p.records));
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true},position={version:1,room:'garden',x:-15,z:-2.1},story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:p};delete story.prepared;
const packet={format:'Aurora.1',records:[position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
assert.throws(()=>validatePortableJourney({...packet,records:[position,{...story,academicAccess:undefined},wallet,null,null]}));
const trays=herbologyTeachingArt(greenhousePlanters.find(p=>p.x===-12.35&&p.z===-3.8));assert.equal(trays.filter(a=>a.kind==='leaf'&&a.mat==='petal').length,9);
const ref=herbologyTeachingArt(greenhousePlanters.find(p=>p.x===-12.35&&p.z===-.7));assert.equal(ref.filter(a=>a.kind==='leaf'&&a.mat==='petal').length,6);
assert(herbologyLab.actors.every(a=>!gardenBlocked(a.x,a.z)));const engine=new NullEngine(),scene=new Scene(engine),g=makeGreenhouseGarden(scene),meshes=g.root.getChildMeshes(false);assert(meshes.length<=12);assert.equal(scene.lights.length,0);const triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);assert(triangles<40000);g.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log('HERBOLOGY_03_04_CANON_LEAF_STAR_LILY_REAL_FIXTURES_PORTABLE_NO_HARVEST_PASS',JSON.stringify({steps:p.herbologyPractice.steps,triangles,batches:meshes.length}));
