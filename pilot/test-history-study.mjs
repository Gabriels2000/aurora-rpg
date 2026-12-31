import {historyS2Ready,historyS2Coherent,recoverHistoryS2} from "./src/year1-history-exam.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer,VertexData} from "@babylonjs/core";
import {HISTORY_STUDY_IDS,HISTORY_STUDY,HISTORY_STUDY_SECTOR,historyStudyView,historyStudyAuthorized,validHistoryStudy,applyHistoryStudyAction} from "./src/history-study.js";
import {historyStudyStory,historyStudyAccess,historyStudyPlan,historyStudyLab,historyS1ExamFixture} from "./test-history-study-fixture.mjs";
import {academicBlocked,makeAcademicSector,academicPlan} from "./src/academic-sectors.js";
import {academicStateFor,emptyAcademicAccess} from "./src/academic-access.js";
import {historyStudyLayout} from "./src/history-study.js";
import {mountHistoryStudy} from "./src/history-study-world.js";
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const layout=historyStudyLab,blocked=(x,z)=>academicBlocked(HISTORY_STUDY_SECTOR,x,z,historyStudyPlan);
assert(layout&&layout.actors.length===4&&layout.actors.every(a=>!blocked(a.x,a.z)));assert(historyStudyPlan.rooms.find(r=>r.id==="arquivo_historico").locked);
assert(!historyStudyLayout(academicPlan(HISTORY_STUDY_SECTOR,academicStateFor(emptyAcademicAccess(),historyStudyStory))));
const eng=new NullEngine(),scene=new Scene(eng),sector=makeAcademicSector(scene,HISTORY_STUDY_SECTOR,academicStateFor(historyStudyAccess,historyStudyStory));
assert(sector.stats.batches<=11&&sector.stats.triangles<25000);const before=scene.meshes.length;
const world=mountHistoryStudy(scene,sector.root,historyStudyPlan);assert(world&&scene.meshes.length===before+1&&scene.lights.length===0);
const mesh=scene.getMeshByName("history-study-folio-atlas"),uv=mesh.getVerticesData(VertexBuffer.UVKind),pos=mesh.getVerticesData(VertexBuffer.PositionKind);assert.equal(mesh.getTotalVertices(),16);const computed=[];VertexData.ComputeNormals(pos,mesh.getIndices(),computed);for(let i=0;i<16;i++)assert(computed[i*3+1]>.99,"Folio pages must face upward and not be culled");
for(let i=0;i<4;i++){assert(uv[i*8+1]<uv[i*8+5]);assert(uv[i*8]>uv[i*8+2]);assert(pos[i*12+2]<pos[i*12+8]);}
const deskD=layout.desks[3],dMax=Math.max(...[12,13,14,15].map(i=>pos[i*3]));assert(dMax<deskD.x+.18,"Desk D must leave the existing catalog index footprint clear");
let p=emptyLessonProgress(),steps=0;
const act=(i,extra={})=>{const a=layout.actors[i];return applyHistoryStudyAction(p,{registered:true,events:historyStudyAccess.events,actorId:a.id,room:HISTORY_STUDY_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
assert(!act(0).changed);
for(const [i,id] of HISTORY_STUDY_IDS.entries()){
 if(i===3){const bridge=LESSONS.find(l=>l.id==="y1_historia_04");for(const stage of bridge.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(p,bridge.id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
 const l=LESSONS.find(l=>l.id===id);for(const [n,s] of l.stages.entries()){if(n===7)break;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
 world.refresh(p);assert.equal(world.status().index,i);
 assert.equal(lessonPhysicalRequirement(p,id).kind,"history-study");assert(!applyLessonAction(p,id,{type:"select",id:l.stages[7].correct??l.stages[7].order[0]}).changed);assert(!act(3).changed);assert(!act(0,{events:[]}).changed);assert(!act(0,{room:"hall"}).changed);assert(!act(0,{position:{x:0,z:0}}).changed);
 for(const j of [2,0,1]){const r=act(j);assert(r.changed&&r.ok);p=r.progress;steps++;assert(isValidLessonProgress(p));assert(!act(j).changed);assert(r.message.includes(HISTORY_STUDY[i].cards[j].title));}
 const menu=act(3);assert(menu.choices?.length===3&&!menu.changed);const wrong=menu.choices.find(c=>c.id!==HISTORY_STUDY[i].correct),bad=act(3,{type:"submit",answer:wrong.id});assert(bad.changed&&!bad.ok);p=bad.progress;assert(lessonPhysicalRequirement(p,id));
 const final=act(3,{type:"submit",answer:HISTORY_STUDY[i].correct});assert(final.changed&&final.ok&&final.completed);p=final.progress;steps++;
 assert(!lessonPhysicalRequirement(p,id));for(const a of l.stages[7].type==="choice"?[l.stages[7].correct]:l.stages[7].order){const r=applyLessonAction(p,id,{type:"select",id:a});assert(r.ok,r.message);p=r.progress;}assert.equal(p.records[id].stage,8);
}
assert.equal(steps,108);assert.deepEqual(p.historyStudy.observed,Array(27).fill(7));assert.deepEqual(p.historyStudy.verified,Array(27).fill(true));assert.equal(p.historyStudy.mistakes,27);assert( historyStudyAuthorized(p,historyStudyAccess.events));assert(!historyStudyAuthorized(p,[]));assert.deepEqual(normalizeLessonProgress(p),p);assert(!validHistoryStudy({...p.historyStudy,observed:[3,7,7,7,7]},p.records));
const oldS2=structuredClone(p);for(const id of HISTORY_STUDY_IDS.slice(19))delete oldS2.records[id];oldS2.historyStudy.observed=oldS2.historyStudy.observed.slice(0,19);oldS2.historyStudy.verified=oldS2.historyStudy.verified.slice(0,19);assert(isValidLessonProgress(oldS2));assert.deepEqual(normalizeLessonProgress(oldS2),oldS2);
const legacy=structuredClone(p);delete legacy.historyStudy;for(const id of HISTORY_STUDY_IDS.slice(3))delete legacy.records[id];assert(isValidLessonProgress(legacy)&&!lessonPhysicalRequirement(legacy,HISTORY_STUDY_IDS[0]));
const previous=structuredClone(p);for(const id of HISTORY_STUDY_IDS.slice(3))delete previous.records[id];previous.historyStudy.observed=previous.historyStudy.observed.slice(0,3);previous.historyStudy.verified=previous.historyStudy.verified.slice(0,3);assert(isValidLessonProgress(previous));assert.deepEqual(normalizeLessonProgress(previous),previous);assert(!isValidLessonProgress({...p,historyStudy:previous.historyStudy}));const legacy5=structuredClone(p);for(const id of HISTORY_STUDY_IDS.slice(5))delete legacy5.records[id];legacy5.historyStudy.observed=legacy5.historyStudy.observed.slice(0,5);legacy5.historyStudy.verified=legacy5.historyStudy.verified.slice(0,5);assert(isValidLessonProgress(legacy5));const legacy9=structuredClone(p);for(const id of HISTORY_STUDY_IDS.slice(9))delete legacy9.records[id];legacy9.historyStudy.observed=legacy9.historyStudy.observed.slice(0,9);legacy9.historyStudy.verified=legacy9.historyStudy.verified.slice(0,9);assert(isValidLessonProgress(legacy9));const recovered=normalizeLessonProgress({...p,historyStudy:previous.historyStudy});assert(isValidLessonProgress(recovered));assert.equal(recovered.records.y1_historia_04.stage,8);assert(!recovered.records.y1_historia_05&&!recovered.records.y1_historia_06);
const story={...historyStudyStory,actionDay:114,academicAccess:historyStudyAccess,lessonProgress:p,narrativeProgress:await historyS1ExamFixture(p)};delete story.prepared;const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:HISTORY_STUDY_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};const bundle={format:"Aurora.1",records:[position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(bundle),bundle);
const facts=narrativeFacts(story,wallet),exam=story.narrativeProgress.semesterHistoryExam;
assert(historyS2Ready(exam,facts));assert(!historyS2Ready(exam,{...facts,actionDay:113}));assert(!historyS2Ready({...exam,submitted:false},facts));assert(!historyS2Coherent(p,undefined,facts));
const recoveredS2=recoverHistoryS2(p,undefined,facts);assert(isValidLessonProgress(recoveredS2));assert(recoveredS2.records.y1_historia_14.stage===8&&!recoveredS2.records.y1_historia_15);assert.equal(recoveredS2.historyStudy.observed.length,13);
const priorS1={...story,lessonProgress:recoveredS2,actionDay:100};assert(validatePortableJourney({...bundle,records:[position,priorS1,wallet,null,null]}));assert.throws(()=>validatePortableJourney({...bundle,records:[position,{...story,actionDay:113},wallet,null,null]}));assert.throws(()=>validatePortableJourney({...bundle,records:[position,{...story,narrativeProgress:undefined},wallet,null,null]}));assert.throws(()=>validatePortableJourney({...bundle,records:[position,{...story,academicAccess:undefined},wallet,null,null]}));
const stats=sector.stats;world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();eng.dispose();
console.log("HISTORY_TWENTY_SEVEN_CANON_PHYSICAL_SOURCE_COMPARISON_FREE_ORDER_ARTIFACTS_NO_NEW_CANON_GATES_PORTABLE_PASS",JSON.stringify({steps,batches:stats.batches,triangles:stats.triangles,additionalFolioMeshes:1}));
