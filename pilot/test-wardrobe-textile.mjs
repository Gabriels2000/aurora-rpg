import assert from "node:assert/strict";
import {Mesh,NullEngine,Scene} from "@babylonjs/core";
import {weave,dress} from "./src/wardrobe-textile.js";
import {createNpcBodyParts,NPC_ART_BUDGET} from "./src/lote8-npc-art.js";
import {SERVICE_PALETTES} from "./src/service-staff.js";
const engine=new NullEngine(),scene=new Scene(engine);
const t=weave(scene),motifs=new Set();
let max=0;
for(const key of ["Aurora","Brumafria","Raizalta","teacher","teacher-alt","Raizalta-alt",...Object.keys(SERVICE_PALETTES)]){
 const parts=dress(createNpcBodyParts(scene,key,SERVICE_PALETTES[key]??["#805031","#a57839","#332925","#dcc18a"]));
 const stitches=parts.find(m=>m.name==="rear embroidery");
 assert(stitches.getVerticesData("normal").every((v,i)=>i%3!==2||v<-.9));
 motifs.add(JSON.stringify(stitches.getVerticesData("position")));
 for(const m of parts){
   const uv=m.getVerticesData("uv");
   assert(uv.every(n=>Number.isFinite(n)&&n>=0&&n<=1));
   if(m.name==="robe")assert(uv.some(n=>n>.8));
   if(m.name==="face")assert(uv.every(n=>n===0));
 }
 const mesh=Mesh.MergeMeshes(parts,true,true);
 assert.equal(mesh.getVerticesData("uv").length,mesh.getTotalVertices()*2);
 max=Math.max(max,mesh.getTotalIndices()/3);
 mesh.dispose();
}
assert(motifs.size>=5);assert(max<=NPC_ART_BUDGET.bodyTriangles);
t.dispose();assert.equal(scene.textures.length,0);
console.log({motifs:motifs.size,max});scene.dispose();engine.dispose();
