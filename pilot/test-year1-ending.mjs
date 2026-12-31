import assert from "node:assert/strict";
import {ArcRotateCamera,NullEngine,Scene,Vector3,MeshBuilder,Frustum} from "@babylonjs/core";
import {closureYear1Fixture} from "./test-year1-closure-integration.mjs";
import {year1EndingPose,mountYear1Ending,YEAR1_ENDING_DURATION} from "./src/cutscenes/year1-ending.js";
import {plan,hallLocation} from "./src/reception.js";
const engine=new NullEngine({renderWidth:1024,renderHeight:768}),scene=new Scene(engine),camera=new ArcRotateCamera("play",.7,.8,9,new Vector3(7,1,-18),scene);scene.activeCamera=camera;
camera.mode=ArcRotateCamera.ORTHOGRAPHIC_CAMERA;camera.orthoTop=4;camera.orthoBottom=-4;camera.orthoLeft=-5;camera.orthoRight=5;camera.minZ=.17;camera.inertialAlphaOffset=.01;
const {progress,facts}=structuredClone(closureYear1Fixture),player=new Vector3(7,0,-18.35),blocked=(x,z)=>plan.obstacles.some(r=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ);
const context={room:"hall",actor:"director",position:player,progress,facts,isBlocked:blocked};
const snapshot=()=>JSON.stringify({mode:camera.mode,alpha:camera.alpha,beta:camera.beta,radius:camera.radius,target:camera.target.asArray(),fov:camera.fov,minZ:camera.minZ,top:camera.orthoTop,bottom:camera.orthoBottom,left:camera.orthoLeft,right:camera.orthoRight,aa:camera.inertialAlphaOffset,limits:[camera.lowerAlphaLimit,camera.upperAlphaLimit,camera.lowerBetaLimit,camera.upperBetaLimit,camera.lowerRadiusLimit,camera.upperRadiusLimit]});
const original=snapshot(),unchanged=JSON.stringify(context);let frozen=false,show=0,hide=0,restore=0,focus=0,beats=[],pauseBefore=false,rm=false,disposed=0;
const opts={scene,camera,getContext:()=>context,captureInput:()=>pauseBefore,freezeInput:()=>{frozen=true;},restoreInput:v=>{assert.equal(v,pauseBefore);frozen=false;restore++;},reducedMotion:()=>rm,focusReturn:()=>focus++,controlsFactory:()=>({show:()=>show++,hide:()=>hide++,beat:b=>beats.push(b.title),dispose:()=>disposed++})};
for(const x of [5.56,7,8.43])for(const z of [-19.3,-18.35,-17]){
 for(let t=0;t<=6000;t+=20){const q=year1EndingPose(t,{x,y:0,z});
  assert(hallLocation(q.eye.x,q.eye.z).id==="director");assert(q.eye.x>4.5&&q.eye.x<9.3&&q.eye.z>-19.2&&q.eye.z<-15.6);
  assert(q.eye.y>=2.35&&q.eye.y<=2.65&&!blocked(q.eye.x,q.eye.z));
  assert(q.look.x>5.5&&q.look.x<8.5&&q.look.z>-21&&q.look.z<-16.5);
 }
 const a=year1EndingPose(0,{x,y:0,z},true),b=year1EndingPose(6000,{x,y:0,z},true);
 assert.deepEqual(a.eye,b.eye);assert.deepEqual(a.look,b.look);assert.notEqual(a.beat.title,b.beat.title);
}
let runtime=mountYear1Ending(opts);
assert(!runtime.start({completed:false,now:0}));
context.room="garden";assert(!runtime.start({completed:true,now:0}));context.room="hall";
context.progress={...progress,year1Departure:undefined};assert(!runtime.start({completed:true,now:0}));context.progress=progress;
context.isBlocked=()=>true;assert(!runtime.start({completed:true,now:0}));context.isBlocked=blocked;
const focusMesh=MeshBuilder.CreateBox("director-frustum-probe",{size:.6},scene);focusMesh.position.set(7,1.22,-19.81);focusMesh.computeWorldMatrix(true);
const count=scene.meshes.length,lights=scene.lights.length;assert(runtime.start({completed:true,now:0}));assert(frozen);
for(let t=100;t<=6000;t+=100){runtime.update(t);if(runtime.active){
 assert(camera.target.asArray().every(Number.isFinite),"Runtime Vector3 target must be finite");
 assert(camera.position.asArray().every(Number.isFinite),"Runtime Vector3 camera position must be finite");
 const planes=Frustum.GetPlanes(camera.getTransformationMatrix());
 assert(focusMesh.isInFrustum(planes),"Physical director folio must remain inside cinematic frustum");
}}
assert(!runtime.active&&!frozen);assert.equal(restore,1);assert.equal(snapshot(),original);assert.equal(JSON.stringify(context),unchanged);
assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,lights);assert.equal(new Set(beats).size,3);
assert(!runtime.start({completed:true,now:7000}));runtime.dispose();assert.equal(disposed,1);
runtime=mountYear1Ending(opts);assert(runtime.start({completed:true,now:100}));assert(runtime.skip());assert(!runtime.skip());assert.equal(snapshot(),original);
runtime.dispose();rm=true;pauseBefore=true;runtime=mountYear1Ending(opts);assert(runtime.start({completed:true,now:100}));runtime.update(250);runtime.dispose();assert.equal(snapshot(),original);assert(!frozen);
runtime=mountYear1Ending({...opts,freezeInput:()=>{frozen=true;throw Error("interrupted")}});assert(!runtime.start({completed:true,now:0}));assert.equal(snapshot(),original);assert(!frozen);runtime.dispose();
scene.dispose();engine.dispose();console.log("YEAR1_ENDING_REAL_COORDINATES_3_BEATS_6S_NO_RESOURCES_CAUSAL_RESTORE_SKIP_REDUCED_MOTION_PASS");
