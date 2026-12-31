import {runicFinalRecordsAuthorized,recoverRunicFinal} from "./src/year1-runic-exam.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {runicFinalCheckpoint} from "./test-runic-final-fixture.mjs";
import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {RUNIC_WORKSHOP_IDS,RUNIC_WORKSHOP,applyRunicWorkshopAction,runicWorkshopView,runicWorkshopDisplay} from "./src/runic-workshop.js";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonPhysicalRequirement,lessonRecord,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {runicWorkshopFixture as f,runicTraceSample} from "./test-runic-workshop-fixture.mjs";
import {attachReplicaBench} from "./src/runic-replicas.js";
import {validatePortableJourney} from "./src/journey.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
let p=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="caligrafia_runica"&&Number(l.id.split("_").at(-1))<=20))
 for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}
const prior=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("atelier",scene),sector={root,plan:f.plan,updateView(){},dispose(){root.dispose();}},report=[];
attachReplicaBench(scene,sector);sector.updateView(f.actor);assert.equal(scene.meshes.length,2);const priorTris=scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);
assert.equal(p.runicWorkshop.steps.length,27);assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(p))),p); // legacy 9-slot S1 save
for(const id of RUNIC_WORKSHOP_IDS.slice(9)){
 const l=LESSONS.find(l=>l.id===id);
 for(const [i,s] of l.stages.entries()){
  if([3,4,7].includes(i)){
   assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:s.correct}).changed);sector.replicas.refreshStudy(p);assert.equal(scene.meshes.length,1);
   let v;while((v=runicWorkshopView(p,id))){
    const pattern=v.pattern,points=runicTraceSample(pattern),act=x=>applyRunicWorkshopAction(p,{...f.context,...x});
    const glyph=v.spec.glyphs[pattern.glyph],base=RESEARCH_RUNES.find(r=>r.id===glyph.id).strokes[pattern.stroke];assert.deepEqual(pattern.points,[[glyph.cx+base[0]*glyph.scale,.5+base[1]*glyph.scale],[glyph.cx+base[2]*glyph.scale,.5+base[3]*glyph.scale]]);
    assert(pattern.points.every(([x,y])=>x>=0&&x<=1&&y>=0&&y<=1));
    if(v.spec.glyphs.length>1){const centers=v.spec.glyphs.map(g=>g.cx),min=pattern.glyph===0?0:(centers[pattern.glyph-1]+glyph.cx)/2,max=pattern.glyph===centers.length-1?1:(centers[pattern.glyph+1]+glyph.cx)/2;assert(pattern.points.every(([x])=>x>min&&x<max));}
    if(v.spec.references?.length){assert(v.spec.references.every(ref=>ref.points.every(([x])=>x<.5)));assert(pattern.points.every(([x])=>x>.5));}
    assert(!act({room:"academic-floor-6",points}).changed);assert(!act({events:[],points}).changed);assert(!act({supervised:false,points}).changed);assert(!act({position:{x:f.actor.x+5,z:f.actor.z},points}).changed);assert(!act({isBlocked:()=>true,points}).changed);
    const bad=act({points:[...points].reverse()});assert(bad.changed&&!bad.ok);assert.equal(runicWorkshopView(bad.progress,id).step,v.step);p=bad.progress;
    const good=act({points});assert(good.ok&&good.changed,good.message);p=good.progress;
    sector.replicas.refreshStudy(p);const state=sector.replicas.studyStatus();assert.equal(state.step,v.step+1);assert.equal(state.scale,v.spec.scale);assert.equal(state.batches,1);assert(state.triangles<priorTris);assert.equal(state.referenceStrokes,v.spec.references.length);assert.deepEqual(state.referenceModes,v.spec.references.map(ref=>ref.mode));
    assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));sector.replicas.refreshStudy(p);assert.deepEqual(sector.replicas.studyStatus(),state);
    report.push({id,stage:i,rune:state.rune,scale:state.scale,step:state.step,triangles:state.triangles});
   }
  }
  const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:s.correct??"continue"});assert(r.ok,r.message);p=r.progress;sector.replicas.refreshStudy(p);
 }
 assert(lessonRecord(p,id).completed);
}
assert.equal(report.length,RUNIC_WORKSHOP.slice(27).reduce((n,s)=>n+s.patterns.length,0));assert.equal(scene.meshes.length,2);
for(const [id,r] of Object.entries(prior.records))assert.deepEqual(p.records[id],r);
const {story,wallet}=runicFinalCheckpoint(p,f);
assert(runicFinalRecordsAuthorized(p,story.narrativeProgress.semesterRunicExam,narrativeFacts(story,wallet)));
const packet={format:"Aurora.1",records:[{version:1,room:"academic-floor-7",x:f.actor.x,z:f.actor.z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
assert.throws(()=>validatePortableJourney({...packet,records:[packet.records[0],{...story,narrativeProgress:undefined},wallet,null,null]}));
assert.equal(p.runicWorkshop.steps.length,51);assert.deepEqual(p.runicWorkshop.steps.slice(0,27),prior.runicWorkshop.steps);
const forged=structuredClone(p);forged.runicWorkshop.steps[27]=0;assert(!isValidLessonProgress(forged));const repaired=normalizeLessonProgress(forged);assert(lessonRecord(repaired,RUNIC_WORKSHOP_IDS[8]).completed);assert.equal(lessonRecord(repaired,RUNIC_WORKSHOP_IDS[9]).stage,3);assert(isValidLessonProgress(repaired));
assert(!runicFinalRecordsAuthorized(p,undefined,{actionDay:114}));assert.deepEqual(recoverRunicFinal(p,undefined,{actionDay:114}),prior);
assert.equal(new Set(RUNIC_WORKSHOP.filter(s=>s.lesson.endsWith("_27")).flatMap(s=>s.glyphs.map(g=>g.id))).size,10);
sector.updateView({x:0,z:0});assert.equal(scene.meshes.length,0);sector.dispose();scene.dispose();engine.dispose();
console.log("RUNIC_WORKSHOP_21_28_PHYSICAL_FINAL_LEGACY_SAVE_AND_S1_PASS",JSON.stringify({actions:report.length,maxTriangles:Math.max(...report.map(r=>r.triangles)),priorTris,steps:p.runicWorkshop.steps}));
