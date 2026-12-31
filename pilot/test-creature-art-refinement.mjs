import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {NullEngine,Scene,TransformNode,StandardMaterial} from "@babylonjs/core";
import {creatureArt} from "./src/creature-art.js";
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("habitat",scene),mat=new StandardMaterial("shared",scene);
const hash=a=>createHash("sha256").update(Buffer.from(Float32Array.from(a).buffer)).digest("hex");
const make=(name,count)=>creatureArt(scene,root,mat,name,count),get=(mesh,k)=>Array.from(mesh.getVerticesData(k));
const lum=make("lumifelis",1);
assert.equal(hash(get(lum.mesh,"position")),"0c153dc72022d6d5c5461b2aff0c863d25d32a2b98622b731f13d75d7506f808");
assert.equal(hash(get(lum.mesh,"normal")),"9669199e0502ed8a3ba5aaac17e90ec405906c150910296c9596126ca208d3a7");
assert.equal(hash(get(lum.mesh,"color")),"94330958d872a9f22595498477a0ff68faf9f79f307cb37f7beaa4ed16d5291e");
lum.pose(340,true);assert.equal(hash(get(lum.mesh,"position")),"d2f6cce415033e3cdb559891d83966e670a1e77afa9ea06336f0f580dfb5d163");
lum.mesh.dispose();
const fox=make("raposa",1),f=fox.mesh,rest=get(f,"position"),normal=get(f,"normal"),tailStart=rest.length-82*3;
assert.equal(f.getTotalIndices()/3,2016);assert(f.getTotalVertices()<6120);
let minOut=1;for(let ring=1;ring<7;ring++)for(let i=0;i<10;i++){const k=tailStart+(ring*10+i)*3,a=i*Math.PI/5;minOut=Math.min(minOut,normal[k]*Math.cos(a)+normal[k+1]*Math.sin(a));}assert(minOut>.65);
const tailIndices=Array.from(f.getIndices()).filter(i=>i>=tailStart/3);assert.equal(tailIndices.length,160*3);assert.equal(new Set(tailIndices).size,82);
for(const ms of [340,540,1000,1500,2200]){
 fox.pose(ms,true);const v=get(f,"position");
 assert.notDeepEqual(v.slice(tailStart),rest.slice(tailStart));
 for(let j=0;j<7;j++)for(let i=0;i<10;i++){
  const a=tailStart+(j*10+i)*3,b=a+30;
  assert(Math.hypot(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2])<.20,"tail rings remain connected, no detached segment");
 }
}
f.dispose();
for(const count of [3,2]){
 const fly=make("pirilampo",count),m=fly.mesh,start=get(m,"position");assert.equal(m.getTotalIndices()/3,368*count);assert.equal(m.subMeshes.length,1);
 const vertices=m.getTotalVertices()/count;assert.equal(vertices,1020);
 fly.pose(340,true);const live=get(m,"position"),translations=[];
 // First 540 vertices comprise abdomen/head/both eyes/antennae/dorsal shell.
 // Every one must translate identically within its insect, not flap with wings.
 for(let k=0;k<count;k++){
  const o=k*vertices*3,delta=[live[o]-start[o],live[o+1]-start[o+1],live[o+2]-start[o+2]];translations.push(delta);
  for(let v=0;v<540;v++)for(let c=0;c<3;c++)assert(Math.abs(live[o+v*3+c]-start[o+v*3+c]-delta[c])<1e-6);
  assert(live.slice(o+540*3,o+vertices*3).some((n,i)=>Math.abs(n-start[o+540*3+i]-delta[i%3])>.01));
 }
 assert(translations.some(t=>Math.abs(t[1]-translations[0][1])>.01),"independent hover phases, count remains unchanged");
 const pose=get(m,"position");m.setEnabled(false);fly.pose(550);assert.deepEqual(get(m,"position"),pose);m.dispose();
}
assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);assert.equal(scene.materials.length,1);mat.dispose();root.dispose();scene.dispose();engine.dispose();console.log("CREATURE_ART_LUMIFELIS_EXACT_RAPOSA_CONTINUOUS_TAIL_PIRILAMPO_FIXED_EYES_INDEPENDENT_HOVER_SINGLE_BATCH_PASS",{tailOutward:minOut});
