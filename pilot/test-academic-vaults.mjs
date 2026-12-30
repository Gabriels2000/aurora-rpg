import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,Camera} from '@babylonjs/core';
import {academicPlan,academicSectors} from './src/academic-sectors.js';
import {mountAcademicVaults,vaultGeometry} from './src/academic-vaults.js';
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
// Locked rooms keep a ceiling in near view: the all-locked north tower
// must draw room roofs above its locked rooms, not corridor vaults only.
const lockedPlan=academicPlan("academic-north-tower",{year:8,masteredYear:7,questStep:6,registration:5,selectedHouse:"Aurora",prepared:true,permissions:["academic-north-tower"],spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]});
assert(lockedPlan.rooms.every(r=>r.locked));
const lockedData=vaultGeometry(lockedPlan),lockedTris=lockedData.indices.length/3;
assert(lockedTris>1128,JSON.stringify({lockedTris}));
for(const r of lockedPlan.rooms){
  let roof=false;
  for(let i=0;i<lockedData.positions.length;i+=3){
    const [x,y,z]=lockedData.positions.slice(i,i+3);
    if(y>6&&x>=r.minX&&x<=r.maxX&&z>r.minZ+.5&&z<r.maxZ-.5)roof=true;
  }
  assert(roof,r.id);
}
console.log({count,max,lockedTris});
scene.dispose();engine.dispose();

// Babylon's clockwise faces must remain visible from below on BOTH sides.
const {addCoves}=await import('./src/vault-coves.js');
const {Vector3}=await import('@babylonjs/core');
const buffer={pos:[],norm:[],colors:[],idx:[]};
addCoves(buffer,{minX:-6,maxX:6,minZ:-7,maxZ:7},6.2,[.4,.49,.59]);
assert.equal(buffer.idx.length,84);
for(let i=0;i<buffer.idx.length;i+=3){
  const [a,b,c]=buffer.idx.slice(i,i+3).map(k=>Vector3.FromArray(buffer.pos,k*3));
  const normal=Vector3.Cross(c.subtract(a),b.subtract(a)).normalize();
  assert(normal.y<0 && normal.x*a.x<0);
  assert(Vector3.Dot(normal,Vector3.FromArray(buffer.norm,buffer.idx[i]*3))>.95);
}
