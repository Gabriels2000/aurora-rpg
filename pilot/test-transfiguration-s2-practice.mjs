import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS as A,TRANSFIG_SECTOR,transfigurationPracticeView,applyTransfigurationAction} from "./src/transfiguration-practice.js";
import {LESSONS,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,applyLessonAction,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {applyLessonAction as fixture,traceSample} from "./test-lesson-gesture-actions.mjs";
import {lessonGesture} from "./src/lesson-gesture.js";
import {transfigurationAcademicAccess} from "./test-transfiguration-lab-fixture.mjs";
import {completeTransfigurationS1Fixture} from "./test-transfiguration-s1-fixture.mjs";
import {transfigurationS2Allowed,transfigurationS2RecordsAuthorized,recoverTransfigurationS2} from "./src/year1-transfiguration-exam.js";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {createClassroomFormSpecimens} from "./src/lote8-form-specimen.js";
import {validatePortableJourney} from "./src/journey.js";
let prior=emptyLessonProgress();
for(const ex of TRANSFIG_EXERCISES.slice(0,14)){const l=LESSONS.find(l=>l.id===ex.lesson);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixture(prior,l.id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);prior=r.progress;}}
prior.transfigurationPractice.steps=prior.transfigurationPractice.steps.slice(0,14);assert(isValidLessonProgress(prior));
const access=transfigurationAcademicAccess(),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:114,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:prior,narrativeProgress:emptyNarrativeProgress()};
const exam=completeTransfigurationS1Fixture({...story,actionDay:100},wallet),facts=narrativeFacts(story,wallet),firstS2=TRANSFIG_EXERCISES[14].lesson;
assert(!transfigurationS2Allowed(firstS2,undefined,facts));assert(!transfigurationS2Allowed(firstS2,exam,{...facts,actionDay:113}));assert(transfigurationS2Allowed(firstS2,exam,facts));
const e=new NullEngine(),s=new Scene(e),world=makeAcademicSector(s,TRANSFIG_SECTOR,academicStateFor(access,{...story,prepared:true})),lab=world.transfigurationLab,layout=lab.layout,blocked=(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,world.plan);
const pos=()=>Array.from(lab.mesh.getVerticesData(VertexBuffer.PositionKind));lab.refresh(prior);const neutral=pos(),indices=Array.from(lab.mesh.getIndices()),material=lab.mesh.material;let progress=prior,at=100,calls=0,gestures=0;
const act=(id,extra={})=>{const a=layout.actors.find(a=>a.id===id);return applyTransfigurationAction(progress,{registered:true,events:access.events,actorId:id,room:TRANSFIG_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
for(const ex of TRANSFIG_EXERCISES.slice(14)){
 const l=LESSONS.find(x=>x.id===ex.lesson);for(const [i,stage] of l.stages.entries()){
  if(i===7)break;
  for(const [j,id] of (stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order).entries()){
   const pattern=lessonGesture(l.id,i,j,id);const r=applyLessonAction(progress,l.id,pattern?{type:"gesture",id,points:traceSample(pattern)}:{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);progress=r.progress;
  }
 }
 assert(lessonPhysicalRequirement(progress,l.id));assert(!applyLessonAction(progress,l.id,{type:"select",id:l.stages[7].correct}).changed);
 let cycle=0;
 for(const [i,id] of ex.actions.entries()){
  assert(!act(id,{room:"hall"}).changed);assert(!act(id,{isBlocked:()=>true}).changed);
  const wrong=id===A.a?A.c:A.a;assert(!act(wrong).changed);
  const before=pos();let r=act(id);
  if(r.gestureRequired){const pattern=r.pattern;assert(!r.changed);assert(!act(id,{type:"gesture",points:traceSample(pattern).reverse()}).changed);r=act(id,{type:"gesture",points:traceSample(pattern)});gestures++;}
  assert(r.ok&&r.changed,r.message);progress=r.progress;calls++;assert(isValidLessonProgress(progress));lab.apply(r,at);
  if(["apply","restore"].includes(r.action)){
   assert(lab.busy());assert(!act(id,{animating:true}).changed);lab.update(at+450);assert.notDeepEqual(pos(),before);assert(lab.status().blend>0&&lab.status().blend<1);lab.update(at+1200);assert(!lab.busy());assert.equal(lab.mesh.material,material);assert.deepEqual(Array.from(lab.mesh.getIndices()),indices);
   const view=transfigurationPracticeView(progress),status=lab.status();assert.deepEqual(status.shapes,view.shapes);assert.equal(status.tokenState,view.tokenState);assert.equal(status.paperState,view.paperState);
   const reload=createClassroomFormSpecimens(s,{parent:null,a:{x:layout.bench.x-layout.bench.w*.27,y:layout.bench.h+.08,z:layout.bench.z},b:{x:layout.bench.x,y:layout.bench.h+.08,z:layout.bench.z},paper:layout.paper,token:layout.token});
   reload.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));assert.deepEqual(reload.status().shapes,status.shapes);assert.equal(reload.status().tokenState,status.tokenState);assert.equal(reload.status().paperState,status.paperState);reload.dispose();
   if(ex.lesson.endsWith("_18")&&r.action==="restore")cycle++;
   if(ex.lesson.endsWith("_20")&&i===6){assert.equal(status.shapes.a,"circle");assert.equal(status.tokenState,"large-circle");}
   if(ex.lesson.endsWith("_23")&&i===5){assert.equal(status.tokenState,"large-hex");assert(Math.abs(status.tokenGeometry.width/.24-1.5)<.001);assert(Math.abs(status.tokenGeometry.height/.16-1.5)<.001);assert(status.tokenGeometry.width>status.tokenGeometry.depth+.02);}
   if(ex.lesson.endsWith("_24")&&i===4){assert.equal(status.tokenState,"large-circle");assert(Math.abs(status.tokenGeometry.width-status.tokenGeometry.depth)<.001);assert(Math.abs(status.tokenGeometry.height-.24)<.001);}
   if(ex.lesson.endsWith("_28")&&i===12){assert.deepEqual(status.shapes,{a:"circle",b:"triangle"});assert.equal(status.tokenState,"large-circle");assert.equal(status.paperState,"folded");}
  }
  if(ex.lesson.endsWith("_24")&&i===0){const g=lab.status().tokenGeometry;assert(g.width>g.depth*1.7,"Prepared elongated piece must have genuinely unequal axes");assert(Math.abs(g.height-.24)<.001);}
  if(ex.lesson.endsWith("_17")&&(i===0||i===4)){
   const geometry=lab.status().tokenGeometry,vertices=pos().slice(geometry.offset*3,(geometry.offset+geometry.vertices)*3);
   const xs=vertices.filter((_,k)=>k%3===0),left=layout.token.sample.x-Math.min(...xs),right=Math.max(...xs)-layout.token.sample.x;
   if(i===0)assert(Math.abs(right-left)>.02,"Prepared hex must be genuinely asymmetric");
   else assert(Math.abs(right-left)<.001,"Corrected hex must be centered");
  }
  at+=1500;
 }
 if(ex.lesson.endsWith("_18"))assert.equal(cycle,2);
 assert.deepEqual(pos(),neutral);const r=applyLessonAction(progress,l.id,{type:"select",id:l.stages[7].correct});assert(r.ok&&r.completed,r.message);progress=r.progress;
}
assert.equal(calls,149);assert.equal(gestures,22);assert.equal(transfigurationPracticeView(progress).completed,28);assert(transfigurationPracticeView(progress).done);
const legacy20=structuredClone(progress);for(const ex of TRANSFIG_EXERCISES.slice(20))delete legacy20.records[ex.lesson];legacy20.transfigurationPractice.steps.length=20;assert(isValidLessonProgress(legacy20));assert.deepEqual(normalizeLessonProgress(legacy20),legacy20);assert(!isValidLessonProgress({...progress,transfigurationPractice:legacy20.transfigurationPractice}));
assert(!transfigurationS2RecordsAuthorized(progress,undefined,facts));assert.deepEqual(recoverTransfigurationS2(progress,undefined,facts),prior);assert(transfigurationS2RecordsAuthorized(progress,exam,facts));
const final={...story,lessonProgress:progress,narrativeProgress:{...story.narrativeProgress,semesterTransfigurationExam:exam}},position={version:1,room:TRANSFIG_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,final,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);assert.throws(()=>validatePortableJourney({...packet,records:[position,{...final,narrativeProgress:undefined},wallet,null,null]}));assert.throws(()=>validatePortableJourney({...packet,records:[position,{...final,actionDay:113},wallet,null,null]}));
assert(world.stats.triangles<25000&&world.stats.batches<=11&&s.lights.length===0);world.dispose();s.dispose();e.dispose();
console.log("TRANSFIGURATION_15_28_149_PHYSICAL_ACTIONS_22_GESTURES_S1_WEEK17_REVERSIONS_PORTABLE_PASS");

// The widened 3D lesson benches must not permit a misleading straight-line
// route through a solid bench. Every pair of the 14 original interaction
// anchors has a safe corridor route to its actual radius.
{
 const {academicPlan,academicBlocked}=await import("./src/academic-sectors.js");
 const {findGuidePath,clearGuideSegment}=await import("./src/mission-guidance.js");
 const {TRANSFIG_SECTOR,transfigurationLabLayout}=await import("./src/transfiguration-practice.js");
 const plan=academicPlan(TRANSFIG_SECTOR,{...story,prepared:true,year:1,permissions:access.permanent});
 const blocked=(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,plan),actors=transfigurationLabLayout(plan).actors;
 assert.equal(actors.length,14);
 const failed={x:7.53,z:-6.484887520891528},goal=actors.find(x=>x.id==="form-study-triangle-b");
 assert(!clearGuideSegment(failed,goal,blocked));assert(findGuidePath(failed,goal,plan.bounds,blocked,{step:.22,radius:.24,maxNodes:30000,budgetMs:4000}));
 for(const from of actors)for(const to of actors){
  const route=findGuidePath(from,to,plan.bounds,blocked,{step:.22,radius:Math.min(.24,to.radius*.5),maxNodes:30000,budgetMs:4000});
  assert(route?.length,from.id+" -> "+to.id);
  for(let i=1;i<route.length;i++)assert(clearGuideSegment(route[i-1],route[i],blocked));
 }
 console.log("TRANSFIG_S2_196_PHYSICAL_ACTOR_PAIR_ROUTES_PASS");
}
