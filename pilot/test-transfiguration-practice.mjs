import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,VertexBuffer,TransformNode,MeshBuilder,Mesh} from "@babylonjs/core";
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS,TRANSFIG_PRECISION_PATTERN,TRANSFIG_SECTOR,transfigurationLabLayout,transfigurationPracticeView,applyTransfigurationAction,validTransfigurationPractice} from "./src/transfiguration-practice.js";
import {academicPlan,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,normalizeLessonProgress,isValidLessonProgress,applyLessonAction,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {createClassroomFormSpecimens} from "./src/lote8-form-specimen.js";
import {validatePortableJourney} from "./src/journey.js";
import {lessonGesture} from "./src/lesson-gesture.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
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
assert(layout&&layout.actors.length===14);assert(layout.actors.every(a=>!blocked(a.x,a.z)));
assert.equal(transfigurationLabLayout(academicPlan(TRANSFIG_SECTOR,{...state,permissions:[]})),null);
// Actual desk surfaces: avoid overlap with the existing central books,
// rear-corner specimens and the original four model cards. These footprints
// mirror academic-sectors / academic-density-art visible fixtures, not new
// colliders. The folded/expanded shapes fit within reserved clear strips.
const intersects=(a,b)=>Math.abs(a.x-b.x)<a.w/2+b.w/2&&Math.abs(a.z-b.z)<a.d/2+b.d/2;
function clearDesk(desk,spec,w,d,coveredBase=false){
 const existing=[{x:desk.x-desk.w*.19,z:desk.z,w:.52,d:.39},{x:desk.x+desk.w*.23,z:desk.z+desk.d*.30,w:.34,d:.39},{x:desk.x+desk.w*.28,z:desk.z-desk.d*.23,w:.72,d:.53},{x:desk.x-desk.w*.44,z:desk.z-desk.d*.33,w:.24,d:.32},{x:desk.x+desk.w*.44,z:desk.z+desk.d*.33,w:.24,d:.32}];
 if(coveredBase)assert.equal(spec.y,desk.h,"Token underside must coincide with its opaque support");else assert(spec.y>desk.h&&spec.y-desk.h<.01);
 const target={...spec,w,d};assert(Math.abs(spec.x-desk.x)+w/2<desk.w/2&&Math.abs(spec.z-desk.z)+d/2<desk.d/2);
 assert(existing.every(obj=>!intersects(target,obj)));
}
clearDesk(layout.desks[1],layout.paper.sample,.56,.50);clearDesk(layout.desks[3],layout.paper.model,.56,.50);
clearDesk(layout.desks[0],layout.token.sample,.36,.36,true);clearDesk(layout.desks[2],layout.token.model,.24,.24,true);clearDesk(layout.desks[2],layout.token.scaleModel,.36,.36,true);
assert(!intersects({...layout.token.model,w:.24,d:.24},{...layout.token.scaleModel,w:.36,d:.36}));
for(const a of layout.actors.slice(-5))for(let t=0;t<=1;t+=.01)assert(!blocked(a.x,-9.5+(a.z+9.5)*t));

let progress=emptyLessonProgress(),calls=0;
const enter=(p,actorId,extra={})=>{const a=layout.actors.find(a=>a.id===actorId);return applyTransfigurationAction(p,{registered:true,events:granted.progress.events,actorId,room:TRANSFIG_SECTOR,position:{x:a.x,y:0,z:a.z},layout,isBlocked:blocked,...extra});}
assert.equal(enter(progress,TRANSFIG_ACTORS.card).changed,false);
const newLearner={version:1,records:{y1_transfiguracao_01:{stage:7,step:0,mistakes:0}}};
assert.equal(lessonPhysicalRequirement(newLearner,"y1_transfiguracao_01").kind,"transfiguration");
assert(!applyLessonAction(newLearner,"y1_transfiguracao_01",{type:"select",id:"stop"}).changed);
const allTheory={version:1,records:Object.fromEntries(TRANSFIG_EXERCISES.slice(0,5).map((d,i)=>[d.lesson,{stage:i===4?3:LESSONS.find(l=>l.id===d.lesson).stages.length,step:0,mistakes:0}]))};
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
for(const [i,exercise] of TRANSFIG_EXERCISES.slice(0,5).entries()){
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
assert.equal(calls,32);assert.equal(transfigurationPracticeView(progress).completed,5);assert(!transfigurationPracticeView(progress).done);assert.equal(transfigurationPracticeView(progress).index,5);assert(!transfigurationPracticeView(progress).ready);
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
// New 06 uses actual gesture actions and a different visible property,
// rather than recertifying the same geometry or granting a new spell.
const sixth="y1_transfiguracao_06";
function finishTheory(id,until){const lesson=LESSONS.find(v=>v.id===id);while((progress.records[id]?.stage??0)<until){
 const record=progress.records[id]??{stage:0,step:0},stage=lesson.stages[record.stage],expected=stage.type==="sequence"?stage.order[record.step]:stage.correct;
 const gesture=lessonGesture(id,record.stage,record.step,expected);
 let action=stage.type==="dialogue"?{type:"continue"}:{type:"select",id:expected};
 if(gesture){assert(!applyLessonAction(progress,id,action).changed,"Gesture cannot be skipped with a button");const bad=applyLessonAction(progress,id,{type:"gesture",id:expected,points:[[.1,.1],[.2,.2]]});assert(!bad.ok);assert.equal(bad.progress.records[id].stage,record.stage);progress=bad.progress;action={type:"gesture",id:expected,points:traceSample(gesture)};}
 const result=applyLessonAction(progress,id,action);assert(result.ok,result.message);progress=result.progress;}}
assert(!applyLessonAction(progress,sixth,{type:"continue"}).changed);
finishTheory("y1_transfiguracao_05",8);finishTheory(sixth,3);
assert(!enter(progress,TRANSFIG_ACTORS.card).changed,"Pigment must be learned before touching the practice objects");
finishTheory(sixth,7);
assert(lessonPhysicalRequirement(progress,sixth));assert(!applyLessonAction(progress,sixth,{type:"select",id:"color"}).changed);
const color=()=>new Float32Array(specimens.mesh.getVerticesData(VertexBuffer.ColorKind));
const natural=color(),naturalPosition=pos();let changedColor=null,sixCalls=0;
for(const id of TRANSFIG_EXERCISES[5].actions){
 const wrong=id===TRANSFIG_ACTORS.c?TRANSFIG_ACTORS.b:TRANSFIG_ACTORS.diamond;assert(!enter(progress,wrong).changed);
 const r=enter(progress,id);assert(r.ok&&r.changed,r.message);sixCalls++;progress=r.progress;assert(isValidLessonProgress(progress));specimens.apply(r,at);
 if(r.action==="apply"||r.action==="restore"){
  assert(specimens.busy());assert(!enter(progress,id,{animating:true}).changed);
  specimens.update(at+400);assert(specimens.status().blend>0&&specimens.status().blend<1);
  const midColor=color();assert.notDeepEqual([...midColor],[...natural]);assert.deepEqual([...midColor.slice(midColor.length/2)],[...natural.slice(natural.length/2)]);
  const middle=pos(),specimenPrefix=(middle.length/2)-((12+8)*4*3);assert.deepEqual([...middle.slice(0,specimenPrefix)],[...naturalPosition.slice(0,specimenPrefix)],"Pigmentation must not alter A geometry");
  specimens.update(at+1100);assert(!specimens.busy());assert.deepEqual([...pos()],[...naturalPosition],"Form must remain untouched at both endpoints");assert.equal(specimens.status().pigments.a,r.toPigment);
  if(r.action==="apply"){
    changedColor=color();assert.notDeepEqual([...changedColor],[...natural]);assert.notDeepEqual([...changedColor],[...midColor]);
    const restoredSpec=createClassroomFormSpecimens(scene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5}});
    restoredSpec.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));
    assert.equal(restoredSpec.status().pigments.a,"verde");assert.deepEqual([...restoredSpec.mesh.getVerticesData(VertexBuffer.ColorKind)],[...changedColor]);restoredSpec.dispose();
  }else {assert.deepEqual([...color()],[...natural]);}
 }
 at+=1500;
}
assert.equal(sixCalls,7);assert(!transfigurationPracticeView(progress).done);assert.equal(transfigurationPracticeView(progress).completed,6);assert.equal(transfigurationPracticeView(progress).index,6);assert(!transfigurationPracticeView(progress).ready);
assert(!lessonPhysicalRequirement(progress,sixth));finishTheory(sixth,8);assert(isValidLessonProgress(progress));assert(!enter(progress,TRANSFIG_ACTORS.a).changed);
const forged=structuredClone(progress);forged.transfigurationPractice.steps[5]=0;assert(!isValidLessonProgress(forged));
const recovered=normalizeLessonProgress(forged);assert(!recovered.records[sixth]);assert.equal(transfigurationPracticeView(recovered).completed,5);assert(isValidLessonProgress(recovered));
const newBackup={...backup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:progress},wallet,null,null]};assert.deepEqual(validatePortableJourney(newBackup),newBackup);
assert.throws(()=>validatePortableJourney({...newBackup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:forged},wallet,null,null]}));
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);
console.log("TRANSFIGURATION_06_ACTUAL_TRACES_SEVEN_AUTHORIZED_ACTIONS_PIGMENT_ONLY_RESTORE_RELOAD_PORTABLE_NO_SPELL_PASS");
// 07 is a new actual paper surface, not another round/square specimen.
const seventh="y1_transfiguracao_07";
finishTheory(seventh,3);assert(!enter(progress,TRANSFIG_ACTORS.card).changed);finishTheory(seventh,7);assert(lessonPhysicalRequirement(progress,seventh));assert(!applyLessonAction(progress,seventh,{type:"select",id:"preserve"}).changed);
const paperRig=createClassroomFormSpecimens(scene,{parent:root,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper});
paperRig.refresh(progress);const paperBuffers=()=>new Float32Array(paperRig.mesh.getVerticesData(VertexBuffer.PositionKind)),paperStart=paperBuffers(),geometry=paperRig.status().paperGeometry,offset=geometry.offset*3,end=offset+geometry.vertices*3;
const flatWidth=geometry.width;assert.equal(flatWidth,.56);
assert.equal(geometry.triangles,64);assert.equal(paperRig.status().paperState,"flat"); // minimal two-wing grid, both sides and reference
const sampleSurfaceLength=verts=>{let total=0;for(let n=0;n<geometry.columns-1;n++){const k=offset+n*3;total+=Math.hypot(verts[k+3]-verts[k],verts[k+4]-verts[k+1],verts[k+5]-verts[k+2]);}return total;};
assert(Math.abs(sampleSurfaceLength(paperStart)-.56)<.00001);
let paperCalls=0,foldedBuffer=null;
for(const id of TRANSFIG_EXERCISES[6].actions){
 const wrong=id===TRANSFIG_ACTORS.paperModel?TRANSFIG_ACTORS.a:TRANSFIG_ACTORS.paperModel;
 if(wrong!==id){const bad=enter(progress,wrong);assert(!bad.changed);assert.deepEqual(bad.progress,progress);}
 const r=enter(progress,id);assert(r.ok&&r.changed,r.message);paperCalls++;progress=r.progress;assert(isValidLessonProgress(progress));paperRig.apply(r,at);
 if(r.action==="apply"||r.action==="restore"){
  assert(paperRig.busy());assert(!enter(progress,id,{animating:true}).changed);
  paperRig.update(at+400);assert(paperRig.status().paperFold>0&&paperRig.status().paperFold<1);
  const middle=paperBuffers();assert.deepEqual([...middle.slice(0,offset)],[...paperStart.slice(0,offset)]);assert.deepEqual([...middle.slice(end)],[...paperStart.slice(end)]);
  assert(Math.abs(sampleSurfaceLength(middle)-.56)<.00001);assert.notDeepEqual([...middle.slice(offset,end)],[...paperStart.slice(offset,end)]);
  paperRig.update(at+1100);assert(!paperRig.busy());assert.equal(paperRig.status().paperState,r.to);
  const after=paperBuffers();assert(Math.abs(sampleSurfaceLength(after)-.56)<.00001);
  if(r.action==="apply"){
   foldedBuffer=after;assert(paperRig.status().paperGeometry.rise>.20&&paperRig.status().paperGeometry.width<.30);
   const reloaded=createClassroomFormSpecimens(scene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper});
   reloaded.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));assert.equal(reloaded.status().paperState,"folded");assert.deepEqual([...reloaded.mesh.getVerticesData(VertexBuffer.PositionKind)],[...foldedBuffer]);reloaded.dispose();
  }else{assert.deepEqual([...after],[...paperStart]);assert.equal(paperRig.status().paperGeometry.rise,0);}
 }
 at+=1500;
}
assert.equal(paperCalls,7);assert(!transfigurationPracticeView(progress).done);assert.equal(transfigurationPracticeView(progress).index,7);assert.equal(transfigurationPracticeView(progress).completed,7);finishTheory(seventh,8);
const fraud=structuredClone(progress);fraud.transfigurationPractice.steps[6]=0;assert(!isValidLessonProgress(fraud));const recovery=normalizeLessonProgress(fraud);assert(!recovery.records[seventh]);assert.equal(recovery.records[sixth].stage,8);assert.equal(transfigurationPracticeView(recovery).completed,6);assert(isValidLessonProgress(recovery));
const paperBackup={...backup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:progress},wallet,null,null]};assert.deepEqual(validatePortableJourney(paperBackup),paperBackup);assert.throws(()=>validatePortableJourney({...paperBackup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:fraud},wallet,null,null]}));
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);
paperRig.dispose();
console.log("TRANSFIGURATION_07_REAL_PAPER_CREASE_7_ACTIONS_CONSERVED_SURFACE_REFERENCE_INTACT_SAVE_RESTORE_PASS");
// 08 and 09: real small piece with separate reference geometries; 08
// changes outline, 09 scales it uniformly without changing its outline.
const tokenRig=createClassroomFormSpecimens(scene,{parent:root,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});
tokenRig.refresh(progress);
const tokenPos=()=>new Float32Array(tokenRig.mesh.getVerticesData(VertexBuffer.PositionKind)),tokenNatural=tokenPos(),naturalGeometry=tokenRig.status().tokenGeometry,tokenOffset=naturalGeometry.offset*3,tokenEnd=tokenOffset+naturalGeometry.vertices*3,closeEnough=(a,b)=>Math.abs(a-b)<.00001;
assert(closeEnough(naturalGeometry.width,.24)&&closeEnough(naturalGeometry.height,.16));
assert(closeEnough(naturalGeometry.bottom,layout.desks[0].h));assert.equal(naturalGeometry.triangles,108,"Only the 36 permanently covered base triangles are removed");
// Compare exact oriented triangle coordinates and normals from Babylon's
// two topologies. No visible top/side triangle was lost or rearranged.
const fullToken=MeshBuilder.CreateCylinder("test-full-token",{diameter:2,height:1,tessellation:12},scene);
const supportedToken=MeshBuilder.CreateCylinder("test-supported-token",{diameter:2,height:1,tessellation:12,cap:Mesh.CAP_END},scene);
const triangleSignature=(mesh,skipCovered)=>{const pos=mesh.getVerticesData(VertexBuffer.PositionKind),norm=mesh.getVerticesData(VertexBuffer.NormalKind),idx=mesh.getIndices(),result=[];let removed=0;
 for(let i=0;i<idx.length;i+=3){const tri=[idx[i],idx[i+1],idx[i+2]];if(skipCovered&&tri.every(n=>norm[n*3+1]<-.99&&Math.abs(pos[n*3+1]+.5)<1e-6)){removed++;continue;}result.push(tri.map(n=>[...pos.slice(n*3,n*3+3),...norm.slice(n*3,n*3+3)].map(v=>Math.round(v*1e6)).join(",")).join("|"));}
 return {triangles:result.sort(),removed};};
const retained=triangleSignature(fullToken,true),actual=triangleSignature(supportedToken,false);assert.equal(retained.removed,12);assert.deepEqual(actual.triangles,retained.triangles);
fullToken.dispose();supportedToken.dispose();

let tokenCalls=0;
for(const ex of TRANSFIG_EXERCISES.slice(7,9)){
 finishTheory(ex.lesson,3);assert(!enter(progress,TRANSFIG_ACTORS.card).changed);finishTheory(ex.lesson,7);
 assert(lessonPhysicalRequirement(progress,ex.lesson));assert(!applyLessonAction(progress,ex.lesson,{type:"select",id:LESSONS.find(l=>l.id===ex.lesson).stages[7].correct}).changed);
 for(const id of ex.actions){
  const wrong=id===TRANSFIG_ACTORS.tokenModel?TRANSFIG_ACTORS.scaleModel:TRANSFIG_ACTORS.tokenModel;
  assert(!enter(progress,wrong).changed);const r=enter(progress,id);assert(r.changed&&r.ok,r.message);progress=r.progress;tokenCalls++;tokenRig.apply(r,at);
  if(r.action==="apply"||r.action==="restore"){
   assert(tokenRig.busy());assert(!enter(progress,id,{animating:true}).changed);tokenRig.update(at+400);assert(tokenRig.status().tokenBlend>0&&tokenRig.status().tokenBlend<1);
   const mid=tokenPos();assert.deepEqual([...mid.slice(0,tokenOffset)],[...tokenNatural.slice(0,tokenOffset)]);assert.deepEqual([...mid.slice(tokenEnd)],[...tokenNatural.slice(tokenEnd)]);
   assert.notDeepEqual([...mid.slice(tokenOffset,tokenEnd)],[...tokenNatural.slice(tokenOffset,tokenEnd)]);assert(closeEnough(tokenRig.status().tokenGeometry.bottom,naturalGeometry.bottom));
   if(ex.property==="token-scale")assert(closeEnough(tokenRig.status().tokenGeometry.width/tokenRig.status().tokenGeometry.height,naturalGeometry.width/naturalGeometry.height));
   tokenRig.update(at+1100);assert(!tokenRig.busy());assert.equal(tokenRig.status().tokenState,r.to);const g=tokenRig.status().tokenGeometry;
   assert(closeEnough(g.bottom,naturalGeometry.bottom));const after=tokenPos();
   if(r.action==="apply"){
    if(ex.property==="token-shape"){assert(closeEnough(g.height,naturalGeometry.height));assert(!closeEnough(g.depth,naturalGeometry.depth));}
    else{assert(closeEnough(g.width/naturalGeometry.width,1.5));assert(closeEnough(g.height/naturalGeometry.height,1.5));assert(closeEnough(g.depth/naturalGeometry.depth,1.5));}
    const reloaded=createClassroomFormSpecimens(scene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});reloaded.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));assert.equal(reloaded.status().tokenState,r.to);assert.deepEqual([...reloaded.mesh.getVerticesData(VertexBuffer.PositionKind)],[...after]);reloaded.dispose();
   }else assert.deepEqual([...after],[...tokenNatural]);
  }
  at+=1500;
 }
 finishTheory(ex.lesson,8);assert(isValidLessonProgress(progress));assert(!lessonPhysicalRequirement(progress,ex.lesson));
}
assert.equal(tokenCalls,14);assert(!transfigurationPracticeView(progress).done);assert.equal(transfigurationPracticeView(progress).completed,9);assert.equal(transfigurationPracticeView(progress).index,9);
const tokenFraud=structuredClone(progress);tokenFraud.transfigurationPractice.steps[8]=0;assert(!isValidLessonProgress(tokenFraud));const tokenRecovery=normalizeLessonProgress(tokenFraud);assert(!tokenRecovery.records.y1_transfiguracao_09);assert.equal(tokenRecovery.records.y1_transfiguracao_08.stage,8);assert.equal(transfigurationPracticeView(tokenRecovery).completed,8);assert(isValidLessonProgress(tokenRecovery));
const tokenBackup={...backup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:progress},wallet,null,null]};assert.deepEqual(validatePortableJourney(tokenBackup),tokenBackup);assert.throws(()=>validatePortableJourney({...tokenBackup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:tokenFraud},wallet,null,null]}));
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);tokenRig.dispose();
console.log("TRANSFIGURATION_08_09_TOKEN_HEX_AND_PROPORTIONAL_SCALE_14_AUTHORIZED_ACTIONS_REFERENCE_INTACT_SAVE_PASS");
// Course operations distinguish a teacher-prepared example from a student's
// committed transformation. Use existing physical fixtures and buffers.
const courseRig=createClassroomFormSpecimens(scene,{parent:root,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});
courseRig.refresh(progress);const coursePos=()=>new Float32Array(courseRig.mesh.getVerticesData(VertexBuffer.PositionKind)),originPos=coursePos(),courseStats=courseRig.status();
const paperLo=courseStats.paperGeometry.offset*3,paperHi=paperLo+courseStats.paperGeometry.vertices*3,tokenLo=courseStats.tokenGeometry.offset*3,tokenHi=tokenLo+courseStats.tokenGeometry.vertices*3,partEnd=paperLo/2;
function assertOtherUnchanged(before,after,target){
 const [lo,hi]=target==="paper"?[paperLo,paperHi]:target==="token"?[tokenLo,tokenHi]:target==="a"?[0,partEnd]:[partEnd,paperLo];
 assert.deepEqual([...after.slice(0,lo)],[...before.slice(0,lo)]);assert.deepEqual([...after.slice(hi)],[...before.slice(hi)]);
}
const assertState=(rig,p)=>{const actual=rig.status(),v=transfigurationPracticeView(p);assert.deepEqual(actual.shapes,v.shapes);assert.equal(actual.paperState,v.paperState);assert.equal(actual.tokenState,v.tokenState);};
let laterCalls=0,partial=null,corrected=null;
for(const ex of TRANSFIG_EXERCISES.slice(9,12)){
 finishTheory(ex.lesson,3);assert(!enter(progress,TRANSFIG_ACTORS.card).changed);finishTheory(ex.lesson,7);assert(lessonPhysicalRequirement(progress,ex.lesson));assert(!applyLessonAction(progress,ex.lesson,{type:"select",id:LESSONS.find(l=>l.id===ex.lesson).stages[7].correct}).changed);
 for(const [i,id] of ex.actions.entries()){
  const prior=coursePos(),wrong=id===TRANSFIG_ACTORS.decoy?TRANSFIG_ACTORS.circle:TRANSFIG_ACTORS.decoy;
  assert(!enter(progress,wrong).changed);const r=enter(progress,id);assert(r.changed&&r.ok,r.message);progress=r.progress;laterCalls++;assert(isValidLessonProgress(progress));courseRig.apply(r,at);
  if(r.action==="prepare"&&ex.operations[i+1]){
   assertState(courseRig,progress);assertOtherUnchanged(prior,coursePos(),r.target);
   // Prepared shape is generated from the same geometry, not an earned cast.
   if(ex.lesson.endsWith("_10"))assert(courseRig.status().paperGeometry.rise>.20);
   if(ex.lesson.endsWith("_11")){partial=coursePos();assert.notDeepEqual([...partial.slice(tokenLo,tokenHi)],[...originPos.slice(tokenLo,tokenHi)]);}
  }
  if(r.action==="apply"||r.action==="restore"){
   assert(courseRig.busy());assert(!enter(progress,id,{animating:true}).changed);courseRig.update(at+400);assert(courseRig.status().blend>0&&courseRig.status().blend<1);const mid=coursePos();assertOtherUnchanged(prior,mid,r.target);assert.notDeepEqual([...mid],[...prior]);
   courseRig.update(at+1100);assert(!courseRig.busy());assertState(courseRig,progress);const after=coursePos();assertOtherUnchanged(prior,after,r.target);
   if(ex.lesson.endsWith("_11")&&r.action==="apply"){corrected=after;assert.notDeepEqual([...corrected.slice(tokenLo,tokenHi)],[...partial.slice(tokenLo,tokenHi)]);assert.notDeepEqual([...corrected.slice(tokenLo,tokenHi)],[...originPos.slice(tokenLo,tokenHi)]);}
   const reload=createClassroomFormSpecimens(scene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});reload.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));assertState(reload,progress);assert.deepEqual([...reload.mesh.getVerticesData(VertexBuffer.PositionKind)],[...after]);reload.dispose();
  }else if(r.action!=="prepare")assert.deepEqual([...coursePos()],[...prior]);
  at+=1500;
 }
 assert.deepEqual([...coursePos()],[...originPos]);finishTheory(ex.lesson,8);assert(isValidLessonProgress(progress));
}
assert.equal(laterCalls,23);assert.equal(transfigurationPracticeView(progress).completed,12);assert(!transfigurationPracticeView(progress).done);
const courseFraud=structuredClone(progress);courseFraud.transfigurationPractice.steps[11]=0;assert(!isValidLessonProgress(courseFraud));const courseRecovery=normalizeLessonProgress(courseFraud);assert(!courseRecovery.records.y1_transfiguracao_12);assert.equal(courseRecovery.records.y1_transfiguracao_11.stage,8);assert.equal(transfigurationPracticeView(courseRecovery).completed,11);
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);courseRig.dispose();
console.log("TRANSFIGURATION_10_12_REVERSE_INCOMPLETE_SAFE_MATERIALS_23_WORLD_ACTIONS_PERSISTENCE_PASS");
// 13: an actual physical target cannot advance on an interaction alone;
// verify an invalid stroke, then the exact trace with the same evaluator.
const precisionRig=createClassroomFormSpecimens(scene,{parent:root,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});
precisionRig.refresh(progress);const ppos=()=>new Float32Array(precisionRig.mesh.getVerticesData(VertexBuffer.PositionKind)),neutral=ppos();let newCalls=0;
for(const ex of TRANSFIG_EXERCISES.slice(12,14)){
 finishTheory(ex.lesson,3);assert(!enter(progress,TRANSFIG_ACTORS.card).changed);finishTheory(ex.lesson,7);assert(lessonPhysicalRequirement(progress,ex.lesson));
 assert(!applyLessonAction(progress,ex.lesson,{type:"select",id:LESSONS.find(l=>l.id===ex.lesson).stages[7].correct}).changed);
 for(const [i,id] of ex.actions.entries()){
  const prior=ppos(),wrong=id===TRANSFIG_ACTORS.a?TRANSFIG_ACTORS.b:TRANSFIG_ACTORS.a;
  if(wrong!==id){const denied=enter(progress,wrong);assert(!denied.changed);}
  let r=enter(progress,id);
  if(ex.operations[i+1]?.gesture){
   assert(r.gestureRequired&&!r.changed);assert.deepEqual(r.progress,progress);
   const bad=enter(progress,id,{type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN).reverse()});
   assert(!bad.ok&&!bad.changed&&bad.gestureRequired);assert.deepEqual(bad.progress,progress);assert.deepEqual([...ppos()],[...prior]);
   assert(!enter(progress,id,{type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN),room:"hall"}).changed);
   r=enter(progress,id,{type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN)});assert(r.ok&&r.message.includes("Traçado verificado"));
  }
  assert(r.ok&&r.changed,r.message);newCalls++;progress=r.progress;assert(isValidLessonProgress(progress));precisionRig.apply(r,at);
  if(r.action==="apply"||r.action==="restore"){
   assert(precisionRig.busy());assert(!enter(progress,id,{animating:true}).changed);
   precisionRig.update(at+400);assert(precisionRig.status().blend>0&&precisionRig.status().blend<1);assertOtherUnchanged(prior,ppos(),r.target);
   precisionRig.update(at+1100);assert(!precisionRig.busy());assertState(precisionRig,progress);const after=ppos();assertOtherUnchanged(prior,after,r.target);
   const reloadedRig=createClassroomFormSpecimens(scene,{parent:null,a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5},paper:layout.paper,token:layout.token});reloadedRig.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))));assertState(reloadedRig,progress);assert.deepEqual([...reloadedRig.mesh.getVerticesData(VertexBuffer.PositionKind)],[...after]);reloadedRig.dispose();
   if(ex.lesson.endsWith("_14")&&i===6){assert.deepEqual(precisionRig.status().shapes,{a:"circle",b:"diamond"});assert(!enter(progress,TRANSFIG_ACTORS.a).changed);}
   if(ex.lesson.endsWith("_14")&&i===8){assert.deepEqual(precisionRig.status().shapes,{a:"circle",b:"square"});}
  }
  at+=1500;
 }
 assert.deepEqual([...ppos()],[...neutral]);finishTheory(ex.lesson,8);assert(isValidLessonProgress(progress));
}
assert.equal(newCalls,18);assert(!transfigurationPracticeView(progress).done);assert.equal(transfigurationPracticeView(progress).completed,14);assert.equal(transfigurationPracticeView(progress).index,14);
const endFraud=structuredClone(progress);endFraud.transfigurationPractice.steps[13]=0;assert(!isValidLessonProgress(endFraud));const endRecovery=normalizeLessonProgress(endFraud);assert(!endRecovery.records.y1_transfiguracao_14);assert.equal(endRecovery.records.y1_transfiguracao_13.stage,8);assert.equal(transfigurationPracticeView(endRecovery).completed,13);
const fullBackup={...backup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:progress},wallet,null,null]};assert.deepEqual(validatePortableJourney(fullBackup),fullBackup);assert.throws(()=>validatePortableJourney({...fullBackup,records:[posSave,{...story,academicAccess:granted.progress,lessonProgress:endFraud},wallet,null,null]}));
assert.deepEqual(quickSpellAvailability({spellUnlocked:true,registered:true,lessonProgress:progress}).map(s=>[s.id,s.status]),learnedBefore);
precisionRig.dispose();console.log("TRANSFIGURATION_13_14_WORLD_GESTURE_NO_CLICK_BYPASS_TWO_CONCURRENT_STATES_REVERSE_ORDER_18_ACTIONS_SAVE_PASS");
const area=makeAcademicSector(scene,TRANSFIG_SECTOR,state);assert(area.transfigurationLab&&area.stats.batches<=11&&area.stats.triangles<25000);assert.equal(area.root.getChildMeshes(false).length,area.stats.batches);
assert.equal(scene.lights.length,0);
const stats=area.stats;area.dispose();specimens.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
scene.dispose();engine.dispose();
console.log("TRANSFIGURATION_FIVE_CANON_EXERCISES_32_PHYSICAL_ACTIONS_GRADUAL_MORPH_WRONG_TARGET_RESTORE_PORTABLE_NO_SPELL_PASS",JSON.stringify({steps:calls,batches:stats.batches,triangles:stats.triangles}));
