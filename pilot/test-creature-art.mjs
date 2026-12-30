import assert from "node:assert/strict";
import {NullEngine,Scene,StandardMaterial,TransformNode} from "@babylonjs/core";
import {creatureArt} from "./src/creature-art.js";
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("habitat",scene);
const mat=new StandardMaterial("coat",scene);
for(const species of ["lumifelis","raposa","pirilampo"]){
 const {mesh,pose}=creatureArt(scene,root,mat,species,species==="pirilampo"?3:1);
 const copy=()=>mesh.getVerticesData("position").slice(),base=copy();
 assert.equal(mesh.subMeshes.length,1);assert(!mesh.isPickable&&!mesh.checkCollisions);
 assert(mesh.getTotalIndices()/3<3000);
 pose(340,true);const active=copy();assert.notDeepEqual(active,base);
 mesh.setEnabled(false);pose(450,true);assert.deepEqual(copy(),active);
 mesh.setEnabled(true);
 for(let ms=500;ms<3200;ms+=60){
  pose(ms,true);
  assert(mesh.getVerticesData("normal").every(Number.isFinite));
  const {minimum,maximum}=mesh.getBoundingInfo().boundingBox;
  const low=minimum.asArray(),high=maximum.asArray();
  assert(copy().every((n,i)=>n>=low[i%3]&&n<=high[i%3]));
 }
 pose(340,true);assert.deepEqual(copy(),active);
 console.log(species,mesh.getTotalIndices()/3);
 mesh.dispose();
}
mat.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);
scene.dispose();engine.dispose();
import {readFileSync} from "node:fs";
for(const id of ["breuasa","orbe-do-abismo","raiz-errante","vigia-de-ardosia","coelho-de-cristal"]){
 const bytes=readFileSync("public/assets/creatures/"+id+".glb");
 assert.equal(bytes.toString("ascii",0,4),"glTF");
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 const model=JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
 assert(model.animations[0].channels.length>0&&model.meshes.length>0);
 assert(model.buffers.every(b=>!b.uri));
 assert.equal(model.nodes[model.scenes[0].nodes[0]].name,id);
}
