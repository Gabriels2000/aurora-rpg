import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,Quaternion} from '@babylonjs/core';
import {mountStudentMotion} from './src/diorama-motion.js';
import {makeCourtyardFacade} from './src/courtyard-facade.js';
const engine=new NullEngine(),scene=new Scene(engine);
const player=new TransformNode("player",scene);
const bones=["spine","head","neck","coat_skirt.back"].map(name=>{
  const n=new TransformNode(name,scene);
  n.rotationQuaternion=Quaternion.Identity();
  return n;
});
const walk={isPlaying:true},cast={isPlaying:false},idle={isPlaying:false},reduced={matches:false};
mountStudentMotion(scene,player,bones,{walk,cast,idle},reduced);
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
const meshes=makeCourtyardFacade(scene);
assert.equal(meshes.length,2);
assert(meshes.every(m=>m.metadata.facadeZMax < -12.2&&!m.isPickable&&!m.checkCollisions));
assert(meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)<=60000-(59537-8260));
scene.dispose();engine.dispose();
console.log("DIORAMA_MOTION_AND_FACADE_PASS");
