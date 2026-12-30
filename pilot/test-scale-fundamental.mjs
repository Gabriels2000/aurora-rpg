import {trailFixture} from "./trail-fixture.mjs";
import {fundamentalTeacherAction} from "./src/fundamental-admission.js";
import {narrativeFacts,applyPracticeAction,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {scaleCast,canReviewForm} from "./src/scales/rehearsal.js";
import assert from "node:assert/strict";
import {Scene,NullEngine,ArcRotateCamera,Vector3} from "@babylonjs/core";
import {academicPlan,academicLocation,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {galleryHeight} from "./src/scales/fundamental.js";
import {firstStations} from "./src/scales/plans.js";
import {fundamentalFixtures,fundamentalFixtureFootprint} from "./src/scales/fundamental-fixtures.js";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {validatePortableJourney} from "./src/journey.js";
const id="academic-floor-4",base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const access=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(access.changed);
const lockedStory={...base,academicAccess:access.progress};
assert(!academicPlan(id,academicStateFromSave(lockedStory,wallet)).fundamental);
assert(academicPlan(id,academicStateFromSave(lockedStory,wallet)).actors.some(a=>a.id==="fundamental-locked"));
const f=trailFixture(),story={...lockedStory,academicAccess:f.story.academicAccess,lessonProgress:f.story.lessonProgress,narrativeProgress:emptyNarrativeProgress()};
const facts=narrativeFacts(story,wallet),teacher={kind:"teacher",id:"school-citizen-faculty-celestine-arvand",personId:"faculty-celestine-arvand",label:"Celestine Arvand",roomId:"sala_de_magia_i"};
let p=story.narrativeProgress;
p={...p,fundamentalAdmission:fundamentalTeacherAction(p,facts,{actor:teacher,where:id,type:"invite",confirmed:true}).record};
for(const spell of ["ventus","motus","aqua"]){const c=createPracticeChallenge(spell),cfg=c.config;c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);let result;if(cfg.mode==="translation"){for(let n=10;n<=70;n+=10)c.moveAlong(n);c.moveAlong(78);result=c.confirmMotion();}else for(let n=0;n<cfg.pulses;n++){c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);result=c.releaseCharge();}const applied=applyPracticeAction(p,facts,{type:"cast",room:id,actor:"practice-"+spell,spell,challengeReceipt:result.receipt});assert(applied.changed);p=applied.progress;}
assert(!academicPlan(id,academicStateFromSave({...story,narrativeProgress:p},wallet)).fundamental);
const approval=fundamentalTeacherAction(p,facts,{actor:teacher,where:id,type:"approve",confirmed:true});assert(approval.changed);
story.narrativeProgress={...p,fundamentalAdmission:approval.record};
const state=academicStateFromSave(story,wallet),plan=academicPlan(id,state),area=plan.fundamental;
assert(area);assert(!academicPlan(id,academicStateFromSave(base,wallet)).fundamental);
const blocked=(x,z)=>academicBlocked(id,x,z,plan);
const packet=(x,z,s=story)=>({format:"Aurora.1",records:[{version:1,room:id,x,z},s,wallet,null,null]});
const queue=[[0,0]],seen=new Set(["0,0"]);
for(const [a,b] of queue)for(const [x,z] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
 const key=x+","+z;
 if(!seen.has(key)&&!blocked(x*.25,z*.25)){queue.push([x,z]);seen.add(key);}
}
const notes=plan.actors.filter(a=>a.kind==="scale-station").map(a=>a.message);assert.equal(new Set(notes).size,5);assert(notes.every(n=>n.length>140&&n.includes("não concede habilidades")));
for(const a of plan.actors.filter(a=>a.kind?.startsWith("scale-"))){
 assert(seen.has(Math.round(a.x*4)+","+Math.round(a.z*4)),a.id);
 assert.equal(academicLocation(id,a.x,a.z,plan).id,area.id);
 assert.doesNotThrow(()=>validatePortableJourney(packet(a.x,a.z)));
 assert.throws(()=>validatePortableJourney(packet(a.x,a.z,base)));assert.throws(()=>validatePortableJourney(packet(a.x,a.z,lockedStory)));
 if(a.kind==="scale-form")continue;
 assert(!scaleCast(area,a,a,a.spell,{},blocked));
 const known={registered:true,spellUnlocked:true};
 assert.equal(!!scaleCast(area,a,a,a.spell,known,blocked),a.spell==="lumen",a.id);
 assert(!scaleCast(area,a,a,a.spell,known,()=>true));
}
assert(!canReviewForm({registered:true}));
for(let n=0;n<=48;n++){
 const z=area.z-n*.25;assert(!blocked(-14,z));assert.equal(galleryHeight(area,-14,z),n*.125);
}
assert(seen.has("-56,"+Math.round((area.z-14)*4)));
for(const f of fundamentalFixtures){
  assert(blocked(f.x,area.z+f.z),f.id);
  const {w,d}=fundamentalFixtureFootprint(f),targets=[[f.x+w/2+.65,area.z+f.z],[f.x-w/2-.65,area.z+f.z],[f.x,area.z+f.z+d/2+.65],[f.x,area.z+f.z-d/2-.65]];
  assert(targets.some(([x,z])=>seen.has(Math.round(x*4)+","+Math.round(z*4))),f.id+" has reachable side");
}
for(let dz=-9;dz<17;dz+=.25)if(Math.abs(dz)>1.25)assert(!blocked(1.65,area.z+dz),"central aisle remains clear");
const engine=new NullEngine(),scene=new Scene(engine);
new ArcRotateCamera("cam",1.2,1.3,3.55,Vector3.Zero(),scene);
const world=makeAcademicSector(scene,id,state),prior=scene.meshes.length;
world.updateView({x:0,z:area.z+7});assert(scene.meshes.length>prior);
world.updateView({x:0,z:0});assert(!scene.getMeshByName("Placa de revisão"));
world.dispose();assert.equal(scene.meshes.length,0);
scene.dispose();engine.dispose();
console.log("FUNDAMENTAL_PASS",area,seen.size);
