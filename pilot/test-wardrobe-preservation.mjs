import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer,Mesh} from "@babylonjs/core";
import {wardrobePixels,weave,dress} from "./src/wardrobe-textile.js";
import {createNpcBodyParts,createNpcBootParts,createNpcArmParts,NPC_ART_BUDGET} from "./src/lote8-npc-art.js";
const pixels=wardrobePixels();
assert.equal(pixels.length,256*128*4);
for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 const expected=y>=12&&y<124&&x>=4&&x<124?219+(x*37+y*19+y*x)%11+((x+y)%6<2?21:0)+(y%2?0:4):255;
 const i=(y*256+x)*4;
 assert.equal(pixels[i],expected);assert.equal(pixels[i+1],expected);
 assert.equal(pixels[i+2],expected===255?255:expected+1);assert.equal(pixels[i+3],255);
}
assert(pixels[(34*256+180)*4]<255);assert(pixels[(96*256+180)*4]<255);
const engine=new NullEngine(),scene=new Scene(engine),texture=weave(scene);
assert.equal(scene.textures.length,1);
for(const key of ["Aurora","Aurora-alt","Brumafria","Brumafria-alt","Raizalta","Raizalta-alt","teacher","teacher-alt"]){
 const parts=createNpcBodyParts(scene,key,["#a57839","#d4aa70","#332925","#dcc18a"]);
 const before=parts.map(m=>({p:Array.from(m.getVerticesData(VertexBuffer.PositionKind)),n:Array.from(m.getVerticesData(VertexBuffer.NormalKind)),c:Array.from(m.getVerticesData(VertexBuffer.ColorKind)),i:Array.from(m.getIndices())}));
 dress(parts);
 for(const [i,m] of parts.entries()){
  assert.deepEqual(Array.from(m.getVerticesData("position")),before[i].p);
  assert.deepEqual(Array.from(m.getVerticesData("normal")),before[i].n);
  assert.deepEqual(Array.from(m.getVerticesData("color")),before[i].c);
  assert.deepEqual(Array.from(m.getIndices()),before[i].i);
  const uv=m.getVerticesData("uv");
  if(["robe","shoulder yoke","under collar"].includes(m.name))assert(uv.every((v,i)=>i%2?v>=.12-1e-6&&v<=.94+1e-6:v<.5));
  if(m.name==="sculpted hair")assert(uv.every((v,i)=>i%2?v>.535&&v<.94:v>.5));
  if(m.name==="face"||m.name==="rear embroidery")assert(uv.every(v=>v===0));
 }
 const mesh=Mesh.MergeMeshes(parts,true,true);assert(mesh.getTotalIndices()/3<=NPC_ART_BUDGET.bodyTriangles);mesh.dispose();
}
for(const m of dress(createNpcBootParts(scene))){
 const uv=m.getVerticesData("uv");
 if(m.name==="sole")assert(uv.every(v=>v===0));else assert(uv.every((v,i)=>i%2?v>.035&&v<.44:v>.5));
 m.dispose();
}
for(const m of dress(createNpcArmParts(scene)))m.dispose();
texture.dispose();assert.equal(scene.textures.length,0);scene.dispose();engine.dispose();
console.log("WARDROBE_CODEX_SWATCH_BYTE_EXACT_CLOTH_AND_NEW_LEATHER_HAIR_SAME_TEXTURE_GEOMETRY_PASS");
