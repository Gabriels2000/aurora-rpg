import assert from "node:assert/strict";
import {NullEngine,Scene,FreeCamera,ArcRotateCamera,Camera,Mesh,Vector3,TransformNode,VertexBuffer} from "@babylonjs/core";
import {SPECIMEN_NAMES,SPECIMEN_ATLAS_WIDTH,SPECIMEN_ATLAS_HEIGHT, specimenAtlasBytes,specimenColorSample,specimenGeometry,viveiroSpecimen,createViveiroSpecimens} from "./src/magical-specimen-art.js";
import {gardenExpansion} from "./src/garden-expansion.js";
import {gardenBlocked,makeGreenhouseGarden,greenhouses} from "./src/greenhouse-garden.js";
import {outdoorLifePlan} from "./src/outdoor-life-details.js";
const specimens=[];
for(const f of gardenExpansion.fixtures.filter(f=>f.kind==="herb-bench"))for(let j=0;j<5;j++){const kind=viveiroSpecimen(f,j);if(kind){const x=f.x+(j%2?.17:-.17),z=f.z+(j-2)*(f.d-.34)/4;assert(gardenBlocked(x,z));specimens.push({kind,x,y:1.075,z});}}
assert.equal(specimens.length,4);assert.equal(new Set(specimens.map(s=>s.kind)).size,4);
const stats=[];
for(const kind of Object.keys(SPECIMEN_NAMES)){
 const high=specimenGeometry(kind),far=specimenGeometry(kind,{low:true});
 assert(high.positions.every(Number.isFinite)&&high.indices.every(n=>Number.isInteger(n)&&n>=0&&n<high.positions.length/3));
 assert.equal(high.uvs.length,high.positions.length/3*2);assert(high.uvs.every(n=>n>0&&n<1));assert.equal(high.weights.length,high.positions.length/3);
 assert(high.indices.length>far.indices.length);
 const xs=high.positions.filter((_,i)=>i%3===0),ys=high.positions.filter((_,i)=>i%3===1),zs=high.positions.filter((_,i)=>i%3===2);
 assert(Math.max(...xs.map(Math.abs),...zs.map(Math.abs))<=.41);assert(Math.max(...ys)<.91);
 stats.push({name:SPECIMEN_NAMES[kind],nearTriangles:high.indices.length/3,farTriangles:far.indices.length/3,height:Math.max(...ys),movingVertices:high.weights.filter(n=>n!==0).length});
}
assert.equal(outdoorLifePlan(greenhouses).length,494);
const pixels=specimenAtlasBytes();assert.equal(pixels.length,SPECIMEN_ATLAS_WIDTH*SPECIMEN_ATLAS_HEIGHT*4);assert.deepEqual(pixels,specimenAtlasBytes());for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],255);
assert.notDeepEqual(specimenColorSample("lumi",.5,.5),specimenColorSample("bruma",.5,.5));assert.notDeepEqual(specimenColorSample("lilyPetal",.5,.5),specimenColorSample("lavenderFlower",.5,.5));
const engine=new NullEngine(),scene=new Scene(engine),camera=new FreeCamera("test-close",new Vector3(0,1.7,-14),scene);camera.setTarget(new Vector3(0,1.5,-16));camera.getViewMatrix();scene.activeCamera=camera;
const parent=new TransformNode("garden-root",scene),ctl=createViveiroSpecimens(scene,parent,specimens);
const near=scene.meshes.find(m=>m.name.endsWith("canônicos próximos")),far=scene.meshes.find(m=>m.name.endsWith("canônicos distantes"));
near.computeWorldMatrix(true);assert.equal(near.getLOD(camera),near);ctl.update(200,camera);assert.equal(ctl.snapshot().pollenVisible,true);assert.equal(ctl.snapshot().pollenCount,6);assert.equal(ctl.snapshot().glintCount,4);
const motionBefore=near.getVerticesData(VertexBuffer.PositionKind).slice(),pollen=scene.meshes.find(m=>m.name.endsWith("pólen ornamental")),pollenBefore=pollen.thinInstanceGetWorldMatrices()[0].getTranslation().clone();
ctl.update(400,camera);assert(near.getVerticesData(VertexBuffer.PositionKind).some((v,i)=>Math.abs(v-motionBefore[i])>.001),"visible petals move");assert(Vector3.Distance(pollenBefore,pollen.thinInstanceGetWorldMatrices()[0].getTranslation())>.002,"pollen moves");
assert.equal(scene.lights.length,0);assert.equal(ctl.snapshot().activeGroups,2);
camera.position.set(0,25,0);camera.setTarget(new Vector3(0,1.5,-16));camera.getViewMatrix(true);assert.equal(near.getLOD(camera),far);ctl.update(600,camera);assert.equal(ctl.snapshot().pollenVisible,false);const stopped=ctl.snapshot().updates;ctl.update(900,camera);assert.equal(ctl.snapshot().updates,stopped);
// Same radius/angles as actual classic camera and the failed browser route.
// Prove the installed Babylon native behavior first, then the local override.
const classic=new ArcRotateCamera("classic-distance-proof",Math.PI/2-.16,.94,22,new Vector3(0,2.25,-15.70904),scene);
classic.mode=Camera.ORTHOGRAPHIC_CAMERA;classic.orthoTop=6;classic.orthoBottom=-6;classic.orthoLeft=-10;classic.orthoRight=10;classic.getViewMatrix(true);scene.activeCamera=classic;
const orthoDistance=Vector3.Distance(classic.globalPosition,near.getBoundingInfo().boundingSphere.centerWorld);
assert(orthoDistance>12);assert.equal(Mesh.prototype.getLOD.call(near,classic),near,"stock Babylon ortho minZ selects high even at 22m");
assert.equal(near.getLOD(classic),far,"specimen-local distance selects low in classic");ctl.update(1000,classic);assert.equal(ctl.snapshot().pollenVisible,false);assert.equal(ctl.snapshot().nearVisible,false);
classic.radius=4.1;classic.getViewMatrix(true);const closeOrtho=Vector3.Distance(classic.globalPosition,near.getBoundingInfo().boundingSphere.centerWorld);assert(closeOrtho<12);
assert.equal(near.getLOD(classic),near,"legitimate close orthographic camera retains high");ctl.update(1200,classic);assert.equal(ctl.snapshot().pollenVisible,true);
classic.mode=Camera.PERSPECTIVE_CAMERA;classic.radius=22;classic.getViewMatrix(true);assert.equal(near.getLOD(classic),far);ctl.update(1400,classic);assert.equal(ctl.snapshot().pollenVisible,false);assert.equal(ctl.snapshot().activeGroups,1);
console.log("SPECIMEN_PHYSICAL_DISTANCE_ORTHO_STOCK_REPRO_AND_LOCAL_FIX",JSON.stringify({orthoDistance,closeOrtho,classicalRadius:22,threshold:12,minZ:classic.minZ}));
const budget=ctl.snapshot();ctl.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
const g=makeGreenhouseGarden(scene),integrated=g.specimenStatus();assert.equal(integrated.count,4);assert.equal(g.root.getChildMeshes().length,11);assert(g.root.getChildMeshes().length+1<=12,"near pollen plus one LOD remains within previous greenhouse batch limit");g.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
scene.dispose();engine.dispose();console.log("CANONICAL_SPECIMEN_FOUR_MODELS_ATLAS_LOD_POLLEN_MOTION_NO_GAMEPLAY_CHANGE_PASS",JSON.stringify({stats,budget,integrated}));
