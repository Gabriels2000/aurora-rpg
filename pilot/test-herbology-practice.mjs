import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {HERBOLOGY_IDS,HERBOLOGY_ACTORS as A,herbologyPracticeView,herbologyPracticeAuthorized,validHerbologyPractice,applyHerbologyAction} from "./src/herbology-practice.js";
import {herbologyStory,herbologyAccess,herbologyLab} from "./test-herbology-practice-fixture.mjs";
import {greenhousePlanters,gardenBlocked,makeGreenhouseGarden} from "./src/greenhouse-garden.js";
import {herbologyTeachingArt} from "./src/herbology-teaching-art.js";
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const layout=herbologyLab;assert(layout&&layout.actors.every(a=>!gardenBlocked(a.x,a.z)));
assert(greenhousePlanters.slice(0,4).every(p=>herbologyTeachingArt(p).length>12));assert(greenhousePlanters.slice(4).every(p=>herbologyTeachingArt(p)===null));
const engine=new NullEngine(),scene=new Scene(engine),garden=makeGreenhouseGarden(scene);assert(garden.root.getChildMeshes(false).length<=12);assert.equal(scene.lights.length,0);
let p=emptyLessonProgress(),actions=0;
const act=(id,extra={})=>{const a=layout.actors.find(a=>a.id===id);return applyHerbologyAction(p,{registered:true,events:herbologyAccess.events,actorId:id,room:"garden",position:a,layout,isBlocked:gardenBlocked,...extra});};
assert(!act(A.lumi).changed);
for(const [i,id] of HERBOLOGY_IDS.entries()){
 const l=LESSONS.find(l=>l.id===id);for(const [n,s] of l.stages.entries()){if(n===7)break;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
 assert(lessonPhysicalRequirement(p,id)?.kind==="herbology");assert(!applyLessonAction(p,id,{type:"select",id:l.stages[7].correct??l.stages[7].order[0]}).changed);
 const initial=i===0?A.lumi:A.root;
 assert(!act(initial,{events:[]}).changed);assert(!act(initial,{room:"hall"}).changed);assert(!act(initial,{position:{x:0,z:0}}).changed);
 const wrong=act(i===0?A.trayS:A.leaf);assert(wrong.changed&&!wrong.ok);p=wrong.progress;
 for(let k=0;k<15;k++){
  const v=herbologyPracticeView(p,id);if(v.done)break;
  if(v.next===A.record){const r=act(A.record);assert(r.choices?.length===3&&!r.changed);const bad=act(A.record,{type:"submit",answer:i===0?"guess":"assume"});assert(bad.changed&&!bad.ok&&!bad.completed);p=bad.progress;}
  const r=act(v.next,v.next===A.record?{type:"submit",answer:i===0?"suspend":"unknown"}:{});assert(r.changed&&r.ok,r.message);p=r.progress;actions++;assert(isValidLessonProgress(p));
 }
 assert(herbologyPracticeView(p,id).done&&!lessonPhysicalRequirement(p,id));for(const a of l.stages[7].type==="choice"?[l.stages[7].correct]:l.stages[7].order){const r=applyLessonAction(p,id,{type:"select",id:a});assert(r.ok,r.message);p=r.progress;}assert.equal(p.records[id].stage,8);
}
assert.equal(actions,11);assert.deepEqual(p.herbologyPractice.steps,[6,5]);assert.equal(p.herbologyPractice.mistakes,4);assert(herbologyPracticeAuthorized(p,herbologyAccess.events));assert(!herbologyPracticeAuthorized(p,[]));assert.deepEqual(normalizeLessonProgress(p),p);
const legacy=structuredClone(p);delete legacy.herbologyPractice;assert(isValidLessonProgress(legacy)&&!lessonPhysicalRequirement(legacy,HERBOLOGY_IDS[0]));
assert(!validHerbologyPractice({...p.herbologyPractice,steps:[7,5]},p.records));
const story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:p};delete story.prepared;const pos={version:1,room:"garden",x:-15,z:-2.1},wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};const bundle={format:"Aurora.1",records:[pos,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(bundle),bundle);
assert.throws(()=>validatePortableJourney({...bundle,records:[pos,{...story,academicAccess:undefined},wallet,null,null]}));
const stats={batches:garden.root.getChildMeshes(false).length,triangles:garden.root.getChildMeshes(false).reduce((n,m)=>n+m.getTotalIndices()/3,0)};
garden.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("HERBOLOGY_TWO_CANON_PHYSICAL_REPLICAS_LABEL_TRAY_ANATOMY_NO_HARVEST_GATES_AUTHORIZED_PORTABLE_PASS",JSON.stringify(stats));
