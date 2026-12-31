import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import assert from "node:assert/strict";
import {NullEngine,Scene,PointLight,Vector3,TransformNode} from "@babylonjs/core";
import {LESSONS} from "./src/lesson-engine.js";
import {LOTE8_MAGIC_IDS,planLote8Magic} from "./src/lote8-magic-intent.js";
import {createLote8CastPresentation,lote8MagicPhase} from "./src/lote8-magic-effects.js";
import {PRACTICE_STATIONS,practiceActor,practiceAction} from "./src/practice-progress.js";
import {mountPracticeStations} from "./src/practice-stations.js";
import {SUPERVISED_CAST_SECONDS,SUPERVISED_RESPONSE_DELAY_MS} from "./src/practice-visual-effects.js";
import {createLote8MagicReview,reviewGesture} from "./src/lote8-magic-review.js";
import {createLote8MagicReviewCutscene,lote8ReviewFrame,reviewNarration} from "./src/cutscenes/lote8-magic-review.js";
const records=Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|1[0-5])$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const state={spellUnlocked:true,registered:true,accessEvents:["orientation-first-year"],lessonProgress:{version:1,records},spellPractice:{version:1,completed:PRACTICE_STATIONS.map(s=>s.spell)}};
const before=JSON.stringify(state);
const engine=new NullEngine(),scene=new Scene(engine);
const real1=new PointLight("base-1",Vector3.Zero(),scene),real2=new PointLight("base-2",Vector3.Zero(),scene);
let quality="high";
const count=()=>scene.lights.filter(l=>l.isEnabled()).length;
const fx=createLote8CastPresentation(scene,{getQuality:()=>quality});
assert.equal(scene.lights.length,4);assert.equal(count(),2);
const hand=new Vector3(0,1.4,0),target={x:1,y:.2,z:1};
assert.equal(lote8MagicPhase(.1).phase,"gather");assert.equal(lote8MagicPhase(.45).phase,"release");assert.equal(lote8MagicPhase(.9).phase,"response");assert.equal(lote8MagicPhase(.9,1.6,false).phase,"sustain");assert.equal(lote8MagicPhase(1.4).phase,"dissipate");assert.equal(lote8MagicPhase(1.6).phase,"idle");
const meshCounts=[];
for(const spell of LOTE8_MAGIC_IDS){
 const p=planLote8Magic({spell,state,mode:"review"});assert(fx.playAuthorized(0,p,{target}));
 for(const [t,phase] of [[120,"gather"],[450,"release"],[900,"response"],[1400,"dissipate"]]){
  assert(fx.update(t,hand));const s=fx.status();assert.equal(s.phase,phase);assert.equal(s.variant,spell);assert.equal(s.supplementalMeshes.length,1);assert(s.pooledLightsEnabled<=1);assert(count()<=3);
  meshCounts.push(scene.meshes.filter(m=>m.isEnabled()).reduce((n,m)=>n+m.getTotalIndices()/3,0));
 }
 assert(!fx.update(1650,hand));assert.equal(count(),2);assert(!fx.status().active);assert.equal(fx.status().supplementalMeshes.length,0);
}
assert(Math.max(...meshCounts)<6000);
const practiceRoot=new TransformNode("practice-test",scene);
const stations=mountPracticeStations(scene,practiceRoot,{rooms:[{id:"sala_de_pratica_supervisionada",locked:false}]});
const stationMeshes=scene.meshes.length;
let priorPractice;const facts={registered:true,accessEvents:["orientation-first-year"],practiceLessons:PRACTICE_STATIONS.map(s=>s.spell)};
for(const station of PRACTICE_STATIONS){
 const spell=station.spell,authority=practiceAction(priorPractice,facts,{actor:station.id,room:"academic-floor-4",type:"cast",spell,challengeReceipt:earnedPracticeReceipt(spell)}),plan=planLote8Magic({spell,state:{...state,spellPractice:priorPractice},kind:"practice",room:"academic-floor-4",origin:practiceActor(station),actor:practiceActor(station),authority,isBlocked:()=>false});
 assert(authority.changed);priorPractice=authority.practice;
 assert(plan.ok,plan.message);assert(!fx.playAuthorized(0,plan),"new practice requires commit");assert(fx.playAuthorized(0,plan,{committed:true}));
 const source=new Vector3(station.approachX,1.1,station.z+.1);
 stations.cast(spell,0);const before=stations.snapshot().find(s=>s.id===station.id);
 assert(fx.update(300,source));let s=fx.status();assert(s.practice.wandVisible&&!s.practice.trailVisible&&s.activeMeshes.length===0);assert.deepEqual(s.practice.source,{x:source.x,y:source.y,z:source.z});
 stations.update(700);assert.deepEqual(stations.snapshot().find(s=>s.id===station.id),before,"response must not precede release");
 assert(fx.update(850,source));s=fx.status();assert.equal(s.phase,"release");assert(s.practice.trailVisible&&s.practice.alpha>.85);assert(count()<=3);
 const tip=s.practice.tip;assert(Math.abs(Math.hypot(tip.x-source.x,tip.y-source.y,tip.z-source.z)-.46)<.01);
 assert(fx.update(1400,source));s=fx.status();assert.equal(s.phase,"response");assert(s.practice.trailVisible&&s.practice.wandVisible);assert.deepEqual(s.practice.head,plan.target,"trail terminates at physical impact");
 stations.update(SUPERVISED_RESPONSE_DELAY_MS+1100);assert(stations.snapshot().find(x=>x.id===station.id).done);
 assert(scene.meshes.length===stationMeshes,"no new FX resources on repeat");
 assert(!fx.update(SUPERVISED_CAST_SECONDS*1000+1,source));assert(!fx.status().practice.active&&!fx.status().practice.trailVisible&&count()===2);
}
stations.dispose();practiceRoot.dispose();

real2.setEnabled(false);
assert(fx.play(0,{spell:"lumen",target}));fx.update(900,hand);assert.equal(fx.status().pooledLightsEnabled,2);assert.equal(count(),3);
real2.setEnabled(true);fx.update(950,hand);assert.equal(fx.status().pooledLightsEnabled,1);assert.equal(count(),3);
quality="low";fx.update(1000,hand);assert.equal(fx.status().pooledLightsEnabled,0);assert.equal(count(),2);fx.stop();
assert(!fx.play(0,{spell:"invented"}));assert(!fx.playAuthorized(0,{ok:true,spell:"lumen",requiresCommit:true}));fx.dispose();
assert.equal(scene.lights.length,2);assert.equal(scene.meshes.length,0);
const demo=createLote8MagicReview(scene,{anchor:{x:3,y:0,z:-2},reducedMotion:true});
assert.equal(scene.lights.length,2,"read-only stage uses no light pool");
assert(!demo.start("clarus",{spellUnlocked:true},0).ok);
const scriptedIds=["clarus","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor"];
assert.equal(new Set(scriptedIds.map(id=>JSON.stringify(reviewGesture(id,.55)))).size,scriptedIds.length);
assert.equal(new Set(["lumen",...scriptedIds].map(id=>reviewNarration(id,"reaction"))).size,10);
for(const id of scriptedIds){
 assert.deepEqual(reviewGesture(id,.55,true),{pitch:0,yaw:0});
 const start=reviewGesture(id,0);assert(Math.abs(start.pitch)<1e-9&&Math.abs(start.yaw)<1e-9);
 const ended=reviewGesture(id,2.5);assert(Math.abs(ended.pitch)<1e-9&&Math.abs(ended.yaw)<1e-9);
}
assert.equal(lote8ReviewFrame(.1).beat,"establish");assert.equal(lote8ReviewFrame(.6).beat,"gesture");assert.equal(lote8ReviewFrame(1.3).beat,"reaction");assert.equal(lote8ReviewFrame(2.4).beat,"return");
assert(lote8ReviewFrame(1.3).focus>.9);assert.equal(lote8ReviewFrame(0).focus,0);assert(lote8ReviewFrame(2.4).focus<.1);
const demoTriangles=[],demoMeshes=[];
for(const spell of LOTE8_MAGIC_IDS){assert(demo.start(spell,state,0).ok);assert(demo.update(1350));const s=demo.status();assert(s.stageEnabled&&s.active===spell);assert.equal(s.presentation.variant,spell);assert.equal(s.presentation.pooledLightsEnabled,0);
 const visible=scene.meshes.filter(m=>m.isEnabled());demoTriangles.push(visible.reduce((n,m)=>n+m.getTotalIndices()/3,0));demoMeshes.push(visible.length);console.log("REVIEW_MESH_WINDOW",spell,visible.length,demoTriangles.at(-1));
 if(spell==="ventus")assert(s.response.spinner>0);if(spell==="motus")assert(s.response.slider>0);if(spell==="aqua")assert(s.response.water>.5);if(spell==="flamma_minor")assert(s.response.flammaIndicator>.5);
 if(spell==="lumen"){assert(s.response.lumenLight>0);assert(demo.update(3100));assert(demo.status().response.lumenLight>.95);assert(!demo.update(5300));assert(!demo.status().stageEnabled);}else assert(demo.skip());assert(!demo.status().stageEnabled);assert.equal(count(),2);
}
assert(Math.max(...demoTriangles)<7500);assert(Math.max(...demoMeshes)<20);assert.equal(JSON.stringify(state),before);demo.dispose();assert.equal(scene.meshes.length,0);
const directed=createLote8MagicReview(scene,{anchor:{x:3,y:0,z:-2}});
assert(directed.start("ventus",state,0).ok);assert(directed.update(550));
const directedStatus=directed.status().response,tipMesh=scene.getMeshByName("Ponta da varinha");tipMesh.computeWorldMatrix(true);
assert(Math.abs(directedStatus.armYaw)>.01);assert(Vector3.Distance(Vector3.FromArray(directedStatus.tip),tipMesh.getAbsolutePosition())<.037);
directed.skip();directed.dispose();assert.equal(scene.meshes.length,0);
let captured=0,restored=0,frozen=0,inputRestored=0,frames=0,failFrame=false;
const cut=createLote8MagicReviewCutscene(scene,{anchor:{x:0,y:0,z:0},cameraAdapter:{capture(){captured++;return {zoom:42};},frame(f){frames++;assert(f.original.zoom===42);if(failFrame)throw Error("adapter failure");},restore(s){restored++;assert.equal(s.zoom,42);}},inputAdapter:{capture:()=>({moving:true}),freeze(){frozen++;},restore(s){inputRestored++;assert(s.moving);}}});
assert(cut.start("lumen",state,0).ok);assert(cut.update(500));assert(cut.skip());assert.equal(captured,1);assert.equal(restored,1);assert.equal(frozen,1);assert.equal(inputRestored,1);
assert(cut.start("clarus",state,0).ok);assert(!cut.update(2600));assert.equal(restored,2);assert.equal(inputRestored,2);
assert(cut.start("aqua",state,0).ok);failFrame=true;assert.throws(()=>cut.update(1000),/adapter failure/);assert.equal(restored,3);assert.equal(inputRestored,3);assert(!cut.status().active);cut.dispose();
assert(lote8ReviewFrame(1,true).phase==="static");assert.equal(lote8ReviewFrame(1.3).phase,"observe");assert.equal(JSON.stringify(state),before);assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,2);scene.dispose();engine.dispose();
console.log("LOTE8_MAGIC_FIVE_PHASES_POOLED_LIGHT_CAP_FALLBACK_3D_REVIEW_RESPONSE_RESTORE_AND_DISPOSAL_PASS",JSON.stringify({maxActiveEffectTriangles:Math.round(Math.max(...meshCounts)),maxDemoTriangles:Math.round(Math.max(...demoTriangles)),maxDemoMeshes:Math.max(...demoMeshes),cameraFrames:frames}));
