import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,VertexBuffer,TransformNode} from "@babylonjs/core";
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS,TRANSFIG_SECTOR,transfigurationLabLayout,transfigurationPracticeView,applyTransfigurationAction,validTransfigurationPractice} from "./src/transfiguration-practice.js";
import {academicPlan,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,normalizeLessonProgress,isValidLessonProgress,applyLessonAction,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {createClassroomFormSpecimens} from "./src/lote8-form-specimen.js";
import {validatePortableJourney} from "./src/journey.js";
import {quickSpellAvailability} from "./src/quick-spells.js";
// Browser integration fence: the action must be dispatched from the academic
// interaction handler, never from the unrelated arrival portal action.
const mainSource=readFileSync(new URL("./src/main.js",import.meta.url),"utf8");
const arrivalStart=mainSource.indexOf("function completePortalArrival(){"),interactStart=mainSource.indexOf("function interact() {"),dispatch=mainSource.indexOf('if(actor?.kind==="transfiguration-lab"&&academic?.transfigurationLab)');
assert(arrivalStart>=0&&interactStart>arrivalStart&&dispatch>interactStart&&dispatch<mainSource.indexOf("function getArrivalLumenContext()"));
assert(!mainSource.slice(arrivalStart,interactStart).includes("applyTransfigurationAction("));
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};
const granted=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(granted.changed);
const state={...story,prepared:true,permissions:granted.progress.permanent,year:1},plan=academicPlan(TRANSFIG_SECTOR,state),layout=transfigurationLabLayout(plan),blocked=(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,plan);
assert(layout&&layout.actors.length===9);assert(layout.actors.every(a=>!blocked(a.x,a.z)));
assert.equal(transfigurationLabLayout(academicPlan(TRANSFIG_SECTOR,{...state,permissions:[]})),null);
let progress=emptyLessonProgress(),calls=0;
const enter=(p,actorId,extra={})=>{const a=layout.actors.find(a=>a.id===actorId);return applyTransfigurationAction(p,{registered:true,events:granted.progress.events,actorId,room:TRANSFIG_SECTOR,position:{x:a.x,y:0,z:a.z},layout,isBlocked:blocked,...extra});}
assert.equal(enter(progress,TRANSFIG_ACTORS.card).changed,false);
const newLearner={version:1,records:{y1_transfiguracao_01:{stage:7,step:0,mistakes:0}}};
assert.equal(lessonPhysicalRequirement(newLearner,"y1_transfiguracao_01").kind,"transfiguration");
assert(!applyLessonAction(newLearner,"y1_transfiguracao_01",{type:"select",id:"stop"}).changed);
const allTheory={version:1,records:Object.fromEntries(TRANSFIG_EXERCISES.map((d,i)=>[d.lesson,{stage:i===4?3:LESSONS.find(l=>l.id===d.lesson).stages.length,step:0,mistakes:0}]))};
assert(isValidLessonProgress(allTheory));assert.equal(lessonPhysicalRequirement(allTheory,"y1_transfiguracao_01"),null);
progress=allTheory;
assert.equal(enter(progress,TRANSFIG_ACTORS.card,{events:[]}).changed,false);
assert.equal(enter(progress,TRANSFIG_ACTORS.card,{room:"hall"}).changed,false);
assert.equal(enter(progress,TRANSFIG_ACTORS.card,{position:{x:0,y:0,z:0}}).changed,false);
assert.equal(enter(progress,TRANSFIG_ACTORS.card,{position:{x:layout.actors[0].x,y:4,z:layout.actors[0].z}}).changed,false);
assert.equal(enter(progress,TRANSFIG_ACTORS.card,{isBlocked:()=>true}).changed,false);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("practice",scene);
const specimens=createClassroomFormSpecimens(scene,{parent:root,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5}});
const pos=()=>new Float32Array(specimens.mesh.getVerticesData(VertexBuffer.PositionKind)),indices=[...specimens.mesh.getIndices()],mat=specimens.mesh.material;
function geometrySamePart(before,after,target){const split=before.length/2,lo=target==="a"?split:0,hi=target==="a"?before.length:split;assert.deepEqual([...before.slice(lo,hi)],[...after.slice(lo,hi)],"Untargeted geometry changed");}
const learnedBefore=quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]);
let at=10;
for(const [i,exercise] of TRANSFIG_EXERCISES.entries()){
 const v=transfigurationPracticeView(progress);assert.equal(v.index,i);assert(v.ready);
 for(const id of exercise.actions){
  const prior=transfigurationPracticeView(progress),wrong=prior.next===TRANSFIG_ACTORS.c?TRANSFIG_ACTORS.a:TRANSFIG_ACTORS.c;
  const bad=enter(progress,wrong);assert(!bad.changed);assert.deepEqual(bad.progress,progress);
  const before=pos(),r=enter(progress,id);assert(r.changed&&r.ok);calls++;assert(isValidLessonProgress(r.progress));
  specimens.apply(r,at);progress=r.progress;
  if(r.action==="apply"||r.action==="restore"){
   assert(specimens.busy());const duplicate=enter(progress,id,{animating:true});assert(!duplicate.changed);
   specimens.update(at+400);
   const middle=pos();assert.notDeepEqual([...middle],[...before]);geometrySamePart(before,middle,r.target);
   assert(specimens.status().blend>0&&specimens.status().blend<1);
   specimens.update(at+1100);assert(!specimens.busy());assert.equal(specimens.status().shapes[r.target],r.to);
   const after=pos();geometrySamePart(before,after,r.target);assert.notDeepEqual([...middle],[...after]);assert.equal(specimens.mesh.material,mat);assert.deepEqual([...specimens.mesh.getIndices()],indices);
   for(const s of ["a","b"])assert.equal(specimens.status().extents[s].material,s==="a"?"madeira":"pedra");
   const restored=new NullEngine(),restoredScene=new Scene(restored),restoredSpec=createClassroomFormSpecimens(restoredScene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5}});
   restoredSpec.refresh(normalizeLessonProgress(progress));assert.deepEqual(restoredSpec.status().shapes,transfigurationPracticeView(progress).shapes);assert.deepEqual([...restoredSpec.mesh.getVerticesData(VertexBuffer.PositionKind)],[...after]);restoredSpec.dispose();restoredScene.dispose();restored.dispose();
  }
  at+=1500;
 }
}
assert.equal(calls,32);assert.equal(transfigurationPracticeView(progress).completed,5);assert(transfigurationPracticeView(progress).done);
assert.deepEqual(progress.records,allTheory.records);
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);
assert(!enter(progress,TRANSFIG_ACTORS.card).changed);
const legacy=structuredClone(progress);delete legacy.transfigurationPractice;assert(isValidLessonProgress(legacy));assert.equal(transfigurationPracticeView(legacy).completed,0);
const invalid={...progress,transfigurationPractice:{version:1,steps:[0,6,6,7]}};assert(!isValidLessonProgress(invalid));assert.equal(normalizeLessonProgress(invalid).transfigurationPractice,undefined);
assert(validTransfigurationPractice(progress.transfigurationPractice,progress.records));assert(validTransfigurationPractice({version:1,steps:progress.transfigurationPractice.steps.slice(0,4)},progress.records));assert(!validTransfigurationPractice(progress.transfigurationPractice,{}));
const posSave={version:1,room:TRANSFIG_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};
const backup={format:"Aurora.1",records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:progress},wallet,null,null]};
assert.deepEqual(validatePortableJourney(backup),backup);
assert.throws(()=>validatePortableJourney({...backup,records:[posSave,{...story,lessonProgress:progress},wallet,null,null]}));
const continued=applyLessonAction(progress,"y1_transfiguracao_05",{type:"select",id:"inspect"});assert(continued.changed);assert.deepEqual(continued.progress.transfigurationPractice,progress.transfigurationPractice);
const area=makeAcademicSector(scene,TRANSFIG_SECTOR,state);assert(area.transfigurationLab&&area.stats.batches<=11&&area.stats.triangles<25000);assert.equal(area.root.getChildMeshes(false).length,area.stats.batches);
assert.equal(scene.lights.length,0);
const stats=area.stats;area.dispose();specimens.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
scene.dispose();engine.dispose();
console.log("TRANSFIGURATION_FIVE_CANON_EXERCISES_32_PHYSICAL_ACTIONS_GRADUAL_MORPH_WRONG_TARGET_RESTORE_PORTABLE_NO_SPELL_PASS",JSON.stringify({steps:calls,batches:stats.batches,triangles:stats.triangles}));
