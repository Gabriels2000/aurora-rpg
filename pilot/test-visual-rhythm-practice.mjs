import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer,VertexData} from "@babylonjs/core";
import {VISUAL_RHYTHM_IDS,VISUAL_RHYTHM_EXERCISES,VISUAL_RHYTHM_SECTOR,RHYTHM_ACTORS,visualRhythmView,validVisualRhythm,visualRhythmAuthorized,applyVisualRhythmAction} from "./src/visual-rhythm-practice.js";
import {visualRhythmStory,visualRhythmAccess,visualRhythmPlan,visualRhythmLab} from "./test-visual-rhythm-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountVisualRhythm} from "./src/visual-rhythm-world.js";
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const layout=visualRhythmLab,blocked=(x,z)=>academicBlocked(VISUAL_RHYTHM_SECTOR,x,z,visualRhythmPlan);
assert(layout&&layout.actors.length===5&&layout.actors.every(a=>!blocked(a.x,a.z)));assert(visualRhythmPlan.rooms.find(r=>r.id==="sala_de_musica_arcana_visual").locked);
assert.deepEqual(VISUAL_RHYTHM_EXERCISES.slice(0,3).map(e=>e.patterns),[[["circle","circle","pause","diamond"],["diamond","pause","circle","diamond"]],[["circle","pause","double"],["double","pause","circle"]],[["circle","pause","diamond"],["diamond","circle","pause","circle"]]]);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,VISUAL_RHYTHM_SECTOR,academicStateFor(visualRhythmAccess,visualRhythmStory));
assert(sector.stats.batches<=11&&sector.stats.triangles<25000);const before=scene.meshes.length,world=mountVisualRhythm(scene,sector.root,visualRhythmPlan);assert(world&&scene.meshes.length===before+1&&scene.lights.length===0);
const m=scene.getMeshByName("silent-visual-rhythm-panel-and-tiles"),pos=m.getVerticesData(VertexBuffer.PositionKind),uv=m.getVerticesData(VertexBuffer.UVKind),norm=[];VertexData.ComputeNormals(pos,m.getIndices(),norm);assert.equal(m.getTotalVertices(),20);
for(let i=0;i<20;i++)assert(norm[i*3+1]>.99);for(let i=0;i<5;i++)assert(uv[i*8]>uv[i*8+2]&&uv[i*8+1]<uv[i*8+5]);
let p=emptyLessonProgress(),actions=0;
const act=(key,extra={})=>{const a=layout.actors.find(a=>a.id===RHYTHM_ACTORS[key]);return applyVisualRhythmAction(p,{registered:true,events:visualRhythmAccess.events,actorId:a.id,room:VISUAL_RHYTHM_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
assert(!act("panel").changed);
for(const [i,id] of VISUAL_RHYTHM_IDS.entries()){
 const lesson=LESSONS.find(l=>l.id===id);for(const [n,s] of lesson.stages.entries()){if(n===7)break;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
 assert.equal(lessonPhysicalRequirement(p,id)?.kind,"visual-rhythm");assert(!applyLessonAction(p,id,{type:"select",id:lesson.stages[7].correct??lesson.stages[7].order[0]}).changed);
 assert(!act("panel",{events:[]}).changed);assert(!act("panel",{room:"hall"}).changed);assert(!act("circle").changed);
 for(let k=0;k<20;k++){
  const v=visualRhythmView(p,id);if(v.done)break;
  if(v.phase==="select"){
   const reread=act("panel");assert(!reread.changed&&reread.ok);
   if(v.filled===0){const wrong=act(v.next==="circle"?"diamond":"circle");assert(wrong.changed&&!wrong.ok);assert.deepEqual(wrong.progress.visualRhythm.steps,p.visualRhythm.steps);p=wrong.progress;}
  }
  const r=act(v.next);assert(r.ok&&r.changed,r.message);p=r.progress;actions++;assert(isValidLessonProgress(p));world.refresh(p);const now=world.status().practice;
  if(v.phase==="select")assert.deepEqual(now.record,v.pattern.slice(0,v.filled+1));assert.deepEqual(normalizeLessonProgress(p),p);
 }
 assert(visualRhythmView(p,id).done&&!lessonPhysicalRequirement(p,id));assert(!act("panel").changed);
 for(const a of lesson.stages[7].type==="choice"?[lesson.stages[7].correct]:lesson.stages[7].order){const r=applyLessonAction(p,id,{type:"select",id:a});assert(r.ok,r.message);p=r.progress;}
 assert.equal(p.records[id].stage,8);
}
assert.equal(actions,89);assert.deepEqual(p.visualRhythm.steps,[12,10,11,12,14,8,10,12]);assert.equal(p.visualRhythm.mistakes,16);assert(!validVisualRhythm({...p.visualRhythm,steps:[13,10,11]},p.records));assert(visualRhythmAuthorized(p,visualRhythmAccess.events));assert(!visualRhythmAuthorized(p,[]));
const legacy=structuredClone(p);for(const id of VISUAL_RHYTHM_IDS.slice(5))delete legacy.records[id];const five=structuredClone(legacy);five.visualRhythm.steps.length=5;assert.deepEqual(normalizeLessonProgress(five),five);delete legacy.visualRhythm;delete legacy.records.y1_musica_arcana_04;delete legacy.records.y1_musica_arcana_05;assert(isValidLessonProgress(legacy)&&!lessonPhysicalRequirement(legacy,VISUAL_RHYTHM_IDS[0]));
const previous=structuredClone(five);delete previous.records.y1_musica_arcana_04;delete previous.records.y1_musica_arcana_05;previous.visualRhythm.steps=previous.visualRhythm.steps.slice(0,3);assert(isValidLessonProgress(previous));assert.deepEqual(normalizeLessonProgress(previous),previous);assert(!isValidLessonProgress({...p,visualRhythm:previous.visualRhythm}));const recovered=normalizeLessonProgress({...p,visualRhythm:previous.visualRhythm});assert(isValidLessonProgress(recovered)&&recovered.records.y1_musica_arcana_03.stage===8&&!recovered.records.y1_musica_arcana_04);
const story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:p};delete story.prepared;const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:VISUAL_RHYTHM_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};const bundle={format:"Aurora.1",records:[position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(bundle),bundle);assert.throws(()=>validatePortableJourney({...bundle,records:[position,{...story,academicAccess:undefined},wallet,null,null]}));
const stats=sector.stats;world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("VISUAL_RHYTHM_EIGHT_CANON_SIXTEEN_PATTERNS_89_PHYSICAL_ACTIONS_SILENT_NO_TIMER_MASTERY_PORTABLE_PASS",JSON.stringify({actions,batches:stats.batches,triangles:stats.triangles,additionalPanelMeshes:1}));
