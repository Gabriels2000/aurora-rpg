import assert from "node:assert/strict";
import {ArcRotateCamera,Camera,NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {panoramaProfile,panoramaHalfHeight,capturePanoramaPose,applyPanoramaPose,restorePanoramaPose} from "./src/lote8-camera-panorama.js";
import {ATRIUM_OVERVIEW,ATRIUM_BOUNDS,atriumViewState,mountLote8Atrium} from "./src/lote8-atrium.js";
const engine=new NullEngine(),scene=new Scene(engine),camera=new ArcRotateCamera("existing",.1,1.16,22,new Vector3(0,1.84,-47),scene);camera.mode=Camera.ORTHOGRAPHIC_CAMERA;camera.upperBetaLimit=1.23;camera.lowerBetaLimit=.82;camera.minZ=.2;
const actor=new TransformNode("player",scene);actor.position.set(0,0,-47);
assert.equal(panoramaProfile("hall",{atriumReady:false,position:actor.position}),null);
assert.equal(panoramaProfile("hall",{atriumReady:true,position:{...actor.position,z:-35}}),null);
assert.equal(panoramaProfile("academic-floor-4",{atriumReady:true,position:actor.position}),null);
const profile=panoramaProfile("hall",{atriumReady:true,position:actor.position});assert(profile);assert.deepEqual(profile.target,ATRIUM_OVERVIEW.target);
for(const aspect of [390/844,844/390,16/9,1]){const half=panoramaHalfHeight(profile,aspect);assert.ok(half>=ATRIUM_OVERVIEW.minHalfHeight);assert.ok(half*aspect>=ATRIUM_OVERVIEW.minHalfWidth-.001);}
const original=capturePanoramaPose(camera),pos=actor.position.asArray();applyPanoramaPose(camera,profile);camera.getViewMatrix(true);
assert.deepEqual(camera.target.asArray(),ATRIUM_OVERVIEW.target);assert.equal(camera.beta,1.23);assert.equal(camera.alpha,ATRIUM_OVERVIEW.alpha);assert.deepEqual(actor.position.asArray(),pos);assert.equal(scene.cameras.length,1);
assert.equal(atriumViewState(actor.position,camera.position),"near");
const root=new TransformNode("g0",scene),atrium=mountLote8Atrium(scene,root);atrium.updateView(actor.position,camera.position);
const status=atrium.snapshot();assert.equal(status.state,"near");assert.equal(status.levels,8);assert.ok(status.coreActiveBatches-Math.max(0,status.gates.filter(g=>g.visible).length-1)<=4&&status.envelope.activeBatches<=16&&status.activeBatches<=23);assert.equal(status.walkableUpperGaleries,0);assert.equal(status.scenicUpperLevels,6);
restorePanoramaPose(camera,original);assert.deepEqual(capturePanoramaPose(camera),original);assert.deepEqual(actor.position.asArray(),pos);
for(const room of ["court","garden"]){assert.equal(panoramaProfile(room,{exteriorReady:false}),null);const e=panoramaProfile(room,{exteriorReady:true});assert.equal(panoramaHalfHeight(e,16/9),room==="court"?35:31);assert.deepEqual(e.target,room==="court"?[0,9.5,-17]:[0,7,-18]);applyPanoramaPose(camera,e);camera.getViewMatrix(true);assert(camera.radius>=100);assert(camera.position.y>50);assert(camera.maxZ>=400);restorePanoramaPose(camera,original);assert.deepEqual(capturePanoramaPose(camera),original);}
assert.equal(ATRIUM_BOUNDS.maxY,26.43);atrium.dispose();scene.dispose();engine.dispose();
console.log("LOTE8_ATRIUM_PANORAMA_PASS",JSON.stringify({realGeometry:true,levels:status.levels,scenicUpperLevels:status.scenicUpperLevels,activeBatches:status.activeBatches,avatarUnchanged:true,poseRestored:true,originalExteriorPreserved:true,portraitLandscapeFraming:true}));
