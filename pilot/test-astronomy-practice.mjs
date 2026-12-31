import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,VertexBuffer} from "@babylonjs/core";
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS as A,ASTRONOMY_SECTOR,astronomyLayout,astronomyActors,astronomyPracticeView,validAstronomyPractice,applyAstronomyAction} from "./src/astronomy-practice.js";
import {astronomyAccess,astronomyPlan,astronomyLab,astronomyStory} from "./test-astronomy-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
import {applyLessonAction,LESSONS,isValidLessonProgress,lessonPhysicalRequirement,normalizeLessonProgress} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {mountAstronomyPractice} from "./src/astronomy-practice-world.js";
const layout=astronomyLab,blocked=(x,z)=>academicBlocked(ASTRONOMY_SECTOR,x,z,astronomyPlan);
assert(layout&&layout.actors.every(a=>!blocked(a.x,a.z)));
const scene=new Scene(new NullEngine()),root=new TransformNode("obs",scene),world=mountAstronomyPractice(scene,root,astronomyPlan);
assert(world);assert.equal(scene.lights.length,0);
const board=scene.getMeshByName("observatory-physical-chart"),verts=board.getVerticesData(VertexBuffer.PositionKind),uv=board.getVerticesData(VertexBuffer.UVKind);for(let i=0;i<4;i++){assert.equal(uv[i*2+1],verts[i*3+2]<0?0:1,"Chart north UV must match fixed north edge");assert.equal(uv[i*2],verts[i*3]>0?1:0,"Chart east UV must match east marker");}
let p={version:1,records:{}};
const act=(id,extra={})=>{const a=layout.actors.find(a=>a.id===id);return applyAstronomyAction(p,{actorId:id,registered:true,events:astronomyAccess.events,room:ASTRONOMY_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
assert(!act(A.point).changed);
for(const [i,id] of ASTRONOMY_IDS.slice(0,8).entries()){
 const l=LESSONS.find(l=>l.id===id);for(const [n,s] of l.stages.entries()){if(n===7)break;for(const action of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:action});assert(r.ok,r.message);p=r.progress;}}
 assert.equal(lessonPhysicalRequirement(p,id).kind,"astronomy");assert(!applyLessonAction(p,id,{type:"select",id:l.stages[7].correct??l.stages[7].order[0]}).changed);world.refresh(p);
 const next=astronomyPracticeView(p,id).next;assert(!act(next,{events:[]}).changed);assert(!act(next,{position:{x:99,z:0}}).changed);
 const wrong=act(astronomyActors(layout,p).find(a=>a.id!==next).id);assert(!wrong.ok&&wrong.changed);p=wrong.progress;
 for(let k=0;k<20;k++){
  const v=astronomyPracticeView(p,id);if(v.done)break;const r=act(v.next);assert(r.changed&&r.ok,r.message);const prev=world.status().angle;p=r.progress;assert(isValidLessonProgress(p));world.refresh(p,r.action==="rotate",1000);
  if(r.action==="rotate"){assert(!act(astronomyPracticeView(p,id).next,{animating:true}).changed);assert.equal(world.status().angle,prev);world.update(1200);assert.notEqual(world.status().angle,prev);world.update(1640);assert.equal(world.status().angle,world.status().target);}
 }
 assert(astronomyPracticeView(p,id).done);assert(!lessonPhysicalRequirement(p,id));for(const a of l.stages[7].type==="choice"?[l.stages[7].correct]:l.stages[7].order){const r=applyLessonAction(p,id,{type:"select",id:a});assert(r.ok,r.message);p=r.progress;}assert.equal(p.records[id].stage,8);
}
assert.deepEqual(p.astronomyPractice.steps,[4,5,4,5,5,5,5,5]);assert.equal(p.astronomyPractice.quarter,0);assert.equal(p.astronomyPractice.mistakes,8);
assert.deepEqual(normalizeLessonProgress(p),p);assert(!validAstronomyPractice({...p.astronomyPractice,quarter:2},p.records));
assert(validAstronomyPractice({...p.astronomyPractice,steps:[4,5]},p.records));
const legacy=structuredClone(p);delete legacy.astronomyPractice;assert(isValidLessonProgress(legacy));assert(!lessonPhysicalRequirement(legacy,ASTRONOMY_IDS[0]));
const pos={version:1,room:ASTRONOMY_SECTOR,x:0,z:-27.15},wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};
const story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress:p};delete story.prepared;
const portable={format:"Aurora.1",records:[pos,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(portable),portable);
assert.throws(()=>validatePortableJourney({...portable,records:[pos,{...story,academicAccess:undefined},wallet,null,null]}));
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();console.log("ASTRONOMY_EIGHT_CANON_PHYSICAL_OBSERVATION_ROTATING_CHART_GATES_WRONG_MARKER_LEGACY_PORTABLE_PASS");
