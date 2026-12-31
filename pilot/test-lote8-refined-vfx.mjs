import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3,PointLight,VertexBuffer} from "@babylonjs/core";
import {buildRefinedSpellGeometry} from "./src/lote8-refined-spell-geometry.js";
import {createLote8CastPresentation} from "./src/lote8-magic-effects.js";
import {LOTE8_MAGIC_IDS,planLote8Magic} from "./src/lote8-magic-intent.js";
import {LESSONS} from "./src/lesson-engine.js";
import {PRACTICE_STATIONS,practiceActor,practiceAction} from "./src/practice-progress.js";
import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import {createClassroomFormSpecimens} from "./src/lote8-form-specimen.js";
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS,TRANSFIG_SECTOR,transfigurationLabLayout,applyTransfigurationAction,transfigurationPracticeView} from "./src/transfiguration-practice.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
const engine=new NullEngine(),scene=new Scene(engine),geom=buildRefinedSpellGeometry(scene);
assert.equal(geom.meshes.length,30);const names=new Set(),counts=[];
for(const m of geom.meshes){assert(!m.isEnabled()&&!m.isPickable&&!m.checkCollisions);assert.equal(m.material,geom.material);assert(!names.has(m.name));names.add(m.name);const c=m.getVerticesData(VertexBuffer.ColorKind),colors=new Set();for(let n=0;n<c.length;n+=4)colors.add(c.slice(n,n+3).join(","));assert(colors.size>=2,"Each silhouette has distinct color accents");assert(m.getTotalIndices()>50&&m.getTotalIndices()/3<1800);counts.push({name:m.name,triangles:m.getTotalIndices()/3,colors:colors.size});}
const spectralIds=["clarus","ventus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor"];
for(const [spell,stages] of Object.entries(geom.stages))for(const [phase,m] of Object.entries(stages)){
 const c=m.getVerticesData(VertexBuffer.ColorKind),alpha=[];for(let i=3;i<c.length;i+=4)alpha.push(c[i]);
 if(spectralIds.includes(spell)){
  const rgb=new Set();for(let i=0;i<c.length;i+=4)rgb.add(c.slice(i,i+3).join(","));
  assert(m.hasVertexAlpha,"Spectral gradient must participate in vertex alpha");assert(Math.min(...alpha)<.15&&Math.max(...alpha)>.9,"Retain bright sparks and fading tips");
  if(spell==="custodia_minor"&&phase==="response")assert(Math.min(...alpha)<=.03,"Shield membrane must remain very translucent");
  assert(rgb.size>=(["ventus","aqua","refectio_minor"].includes(spell)?12:5));assert(m.getTotalIndices()/3<700);
 }else assert(alpha.every(v=>v===1),"No vertex alpha regression for approved effects");
}
for(const m of geom.meshes)m.dispose();geom.material.dispose();
assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.lights.length,0);
const real1=new PointLight("ambient 1",Vector3.Zero(),scene),real2=new PointLight("ambient 2",Vector3.Zero(),scene);
const fx=createLote8CastPresentation(scene,{getQuality:()=>"high"}),initial=scene.meshes.length,materials=scene.materials.length,target={x:1.1,y:.3,z:2},hand=new Vector3(0,1.4,0);
const records=Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|1[0-5])$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const state={registered:true,spellUnlocked:true,accessEvents:["orientation-first-year"],lessonProgress:{version:1,records},spellPractice:{version:1,completed:PRACTICE_STATIONS.map(s=>s.spell)}},before=JSON.stringify(state),samples=[];
for(const spell of LOTE8_MAGIC_IDS){const plan=planLote8Magic({spell,state,mode:"review"});assert(plan.ok);assert(fx.playAuthorized(0,plan,{target}));let previous;
 for(const [time,phase] of [[120,"gather"],[450,"release"],[900,"response"],[1400,"dissipate"]]){
  assert(fx.update(time,hand));const s=fx.status();assert.equal(s.phase,phase);assert.equal(s.supplementalMeshes.length,1);assert(s.refined?.triangles>0);assert(scene.lights.filter(l=>l.isEnabled()).length<=3);assert(scene.meshes.length===initial&&scene.materials.length===materials);
  if(phase!=="dissipate")assert.notEqual(s.refined.stage,previous);if(phase==="dissipate")assert.equal(s.refined.stage,previous);
  previous=s.refined.stage;if(phase==="release"){assert(s.refined.position[2]>0&&s.refined.position[2]<target.z);assert(Math.abs(s.refined.rotation[1]-Math.atan2(target.x-hand.x,target.z-hand.z))<.01);}
  if(phase==="response")assert(Math.hypot(s.refined.position[0]-target.x,s.refined.position[2]-target.z)<.001);
  samples.push({spell,phase,...s.refined});
 }
 assert(!fx.update(1700,hand));assert.equal(fx.status().supplementalMeshes.length,0);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,2);
}
assert(!fx.playAuthorized(0,planLote8Magic({spell:"motus",state:{spellUnlocked:true},mode:"review"}),{target}));
const station=PRACTICE_STATIONS.find(s=>s.spell==="motus"),facts={registered:true,accessEvents:["orientation-first-year"],practiceLessons:["ventus","motus","aqua","flamma_minor"]},actor=practiceActor(station),prState={...state,spellPractice:undefined};
const plan=planLote8Magic({spell:"motus",state:prState,kind:"practice",room:"academic-floor-4",origin:actor,actor,authority:practiceAction(undefined,facts,{actor:station.id,room:"academic-floor-4",type:"cast",spell:"motus",challengeReceipt:earnedPracticeReceipt("motus")}),isBlocked:()=>false});
assert(plan.ok);assert(!fx.playAuthorized(0,plan));assert(fx.playAuthorized(0,plan,{committed:true}));const source=new Vector3(actor.x,1.1,actor.z);
assert(fx.update(850,source));let s=fx.status();assert(s.practice.trailVisible&&s.practice.wandVisible);assert.deepEqual(s.refined.position,[s.practice.head.x,s.practice.head.y,s.practice.head.z],"Motus refined projectile must follow actual supervised trail head");
assert(fx.update(1500,source));s=fx.status();assert.equal(s.phase,"response");assert.deepEqual(s.practice.head,plan.target);assert.equal(s.refined.position[0],plan.target.x);assert.equal(s.refined.position[2],plan.target.z);
fx.stop();assert.equal(JSON.stringify(state),before);assert.equal(scene.meshes.length,initial);fx.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.lights.length,2);real1.dispose();real2.dispose();
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},grant=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
const academicState={...story,prepared:true,permissions:grant.progress.permanent,year:1},room=academicPlan(TRANSFIG_SECTOR,academicState),layout=transfigurationLabLayout(room),blocked=(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,room);
let progress={version:1,records:{y1_transfiguracao_01:{stage:7,step:0,mistakes:0}}};
const specimens=createClassroomFormSpecimens(scene,{a:{x:11.45,y:1.37,z:-12.5},b:{x:12.15,y:1.37,z:-12.5}}),ex=TRANSFIG_EXERCISES[0];
const pos=()=>Array.from(specimens.mesh.getVerticesData(VertexBuffer.PositionKind)),norm=()=>Array.from(specimens.mesh.getVerticesData(VertexBuffer.NormalKind));
for(const id of ex.actions.slice(0,ex.applyStep)){const a=layout.actors.find(a=>a.id===id);const res=applyTransfigurationAction(progress,{registered:true,events:grant.progress.events,actorId:id,room:TRANSFIG_SECTOR,position:{x:a.x,y:0,z:a.z},layout,isBlocked:blocked});assert(res.changed&&res.ok);progress=res.progress;const prior=pos();specimens.apply(res,0);
 if(res.action==="apply"){
  assert(specimens.busy());assert.equal(scene.meshes.length,1);assert.equal(scene.materials.length,1);assert.equal(scene.lights.length,0);const n=prior.length/2;
  for(const [time,phase] of [[80,"prepare"],[400,"reshape"],[930,"settle"]]){assert(specimens.update(time));const v=specimens.status(),now=pos();assert.equal(v.field.phase,phase);assert(v.field.envelope>0);assert.equal(v.field.target,res.target);assert.notDeepEqual(now,prior);assert.deepEqual(now.slice(n),prior.slice(n));assert(norm().every(Number.isFinite));}
  specimens.update(1100);assert(!specimens.busy());assert.equal(specimens.status().field.phase,"idle");assert.equal(specimens.status().field.envelope,0);assert.equal(specimens.status().shapes.a,"circle");assert.equal(transfigurationPracticeView(progress).shapes.a,"circle");
 }
}
assert.equal(specimens.status().field.extraTriangles,80);assert.equal(scene.meshes.length,1);specimens.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("REFINED_TEN_MAGIC_30_POOLED_SILHOUETTES_TARGETED_PHASES_NO_LIGHTS_SINGLE_BATCH_TRANSFIG_PASS",JSON.stringify({counts,samples,transfigurationExtraTriangles:80}));
