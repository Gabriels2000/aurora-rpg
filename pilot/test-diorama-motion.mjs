import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,Quaternion} from '@babylonjs/core';
import {mountStudentMotion} from './src/diorama-motion.js';
import {makeCourtyardFacade} from './src/courtyard-facade.js';
import {thresholdAtlasBytes,thresholdUV,thresholdSample} from './src/threshold-surface-atlas.js';
import {VertexBuffer} from '@babylonjs/core';
const engine=new NullEngine(),scene=new Scene(engine);
const player=new TransformNode("player",scene);
const bones=["spine","head","neck","coat_skirt.back"].map(name=>{
  const n=new TransformNode(name,scene);
  n.rotationQuaternion=Quaternion.Identity();
  return n;
});
const walk={isPlaying:true},cast={isPlaying:false},idle={isPlaying:false},reduced={matches:false};
let study=false,studyCalls=0;
mountStudentMotion(scene,player,bones,{walk,cast,idle,studyGesture:bend=>{if(study){studyCalls++;bend("head",.22,0,0);bend("spine",.10,0,0);}}},reduced);
function step(moving){
  player.position.x+=.05;
  player.rotation.y+=.1;
  scene.onBeforeRenderObservable.notifyObservers(scene);
  assert.equal(!bones[0].rotationQuaternion.equals(Quaternion.Identity()),moving);
  scene.onAfterRenderObservable.notifyObservers(scene);
  assert(bones.every(n=>n.rotationQuaternion.equals(Quaternion.Identity())));
}
for(let i=0;i<100;i++)step(true);
cast.isPlaying=true;step(false);
cast.isPlaying=false;reduced.matches=true;step(false);
reduced.matches=false;walk.isPlaying=false;step(false);
idle.isPlaying=true;step(true);
study=true;scene.onBeforeRenderObservable.notifyObservers(scene);assert.equal(studyCalls,1);assert(!bones[1].rotationQuaternion.equals(Quaternion.Identity()));scene.onAfterRenderObservable.notifyObservers(scene);assert(bones.every(n=>n.rotationQuaternion.equals(Quaternion.Identity())),"secondary and study poses must restore base rig together");study=false;
const meshes=makeCourtyardFacade(scene);
assert.equal(meshes.length,2);
assert(meshes.every(m=>m.metadata.facadeZMax < -12.2&&!m.isPickable&&!m.checkCollisions));
const detail=meshes[0].metadata.portalRefinement;assert.deepEqual([detail.voussoirs,detail.grainMarks,detail.hinges,detail.handles,detail.carvedGlyphs,detail.parts,detail.triangles],[12,34,4,2,9,85,448]);assert(detail.maxZ<-12.2&&detail.minY>=.5);assert(meshes.every(m=>m.subMeshes.length===1));assert.equal(scene.lights.length,0);
const focal=meshes[0].metadata.portalTexture;assert.deepEqual(focal.paintedCounts,{wood:9,stone:40,metal:3});assert.deepEqual(focal.paintedVertices,{wood:202,stone:704,metal:90});
const uv=meshes[0].getVerticesData(VertexBuffer.UVKind),cellCounts=[0,0,0,0],white=thresholdUV("neutral");
for(let i=0;i<uv.length;i+=2){const cell=(uv[i]<.5?0:1)+(uv[i+1]<.5?0:2);cellCounts[cell]++;if(cell===0)assert(Math.abs(uv[i]-white[0])<1e-6&&Math.abs(uv[i+1]-white[1])<1e-6);}
assert.deepEqual(cellCounts,[focal.neutralVertices,202,704,90]);assert.equal(meshes[0].material.albedoTexture.name,"Aurora • portal cedar and limestone atlas");assert(!meshes[1].material.albedoTexture);
const atlas=thresholdAtlasBytes();assert.equal(atlas.length,256*256*4);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*256+x)*4;assert(atlas[i]===255&&atlas[i+1]===255&&atlas[i+2]===255&&atlas[i+3]===255);}
assert.deepEqual(thresholdSample("neutral",.1,.9),[255,255,255]);assert.notDeepEqual(thresholdSample("wood",.2,.3),thresholdSample("wood",.7,.6));assert.notDeepEqual(thresholdSample("stone",.1,.2),thresholdSample("stone",.6,.7));
assert(meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)<=60000-(59537-8260));
scene.dispose();engine.dispose();
console.log("DIORAMA_MOTION_AND_FACADE_PASS");
