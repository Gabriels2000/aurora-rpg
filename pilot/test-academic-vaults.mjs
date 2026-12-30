import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,Camera} from '@babylonjs/core';
import {academicPlan,academicSectors} from './src/academic-sectors.js';
import {mountAcademicVaults} from './src/academic-vaults.js';
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("test",scene);
let count=0,max=0;
for(const def of academicSectors){
  const plan=academicPlan(def.id,{year:8,masteredYear:7,questStep:6,registration:5,selectedHouse:"Aurora",
    prepared:true,permissions:[def.id,...def.rooms.map(r=>r.id)],spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]});
  const before=JSON.stringify(plan);
  const vaults=mountAcademicVaults(scene,root,plan);
  if(!vaults){assert.equal(def.id,"academic-basement");continue;}
  const camera={mode:Camera.ORTHOGRAPHIC_CAMERA,radius:3.55};
  vaults.update(camera);
  assert.equal(scene.meshes.length,0);
  camera.mode=Camera.PERSPECTIVE_CAMERA;
  vaults.update(camera);
  const [m]=scene.meshes;
  assert.equal(scene.meshes.length,1);
  assert(m.isEnabled()&&!m.isPickable&&!m.checkCollisions);
  assert(m.getVerticesData("position").every(Number.isFinite));
  max=Math.max(max,m.getTotalIndices()/3);
  camera.mode=Camera.ORTHOGRAPHIC_CAMERA;
  vaults.update(camera);assert(m.isDisposed());
  vaults.dispose();
  assert.equal(scene.meshes.length,0);
  assert.equal(JSON.stringify(plan),before);
  count++;
}
assert(max<6000);
console.log({count,max});
scene.dispose();engine.dispose();
