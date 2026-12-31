import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {makeCastleExterior,EXTERIOR_PROFILE} from "./src/castle-exterior.js";
const e=new NullEngine(),scene=new Scene(e);
for(const [sector,expected,far] of [["court",2184,false],["garden",1587,true]]){
 const m=makeCastleExterior(scene,{sector}),r=m.art.retained,verts=m.batches[0].getVerticesData(VertexBuffer.PositionKind),norm=m.batches[0].getVerticesData(VertexBuffer.NormalKind),uv=m.batches[0].getVerticesData(VertexBuffer.UVKind);
 assert.equal(m.batches.length,2);assert.equal(m.batches.reduce((a,b)=>a+b.getTotalIndices()/3,0),expected);
 assert.equal(scene.lights.length,0);assert.equal(EXTERIOR_PROFILE.levelCount,8);
 assert.equal(r["beveled storey course"].parts,far?17:30);
 assert.equal(r["masonry buttress"].parts,far?9:18);
 assert.equal(r["beveled lancet reveal"].parts,far?4:8);
 assert.equal(r["tower gallery collar"].parts,3);
 assert.equal(r["tower gallery collar"].triangles,48);
 assert.equal(m.art.rearSideRetained.parts,far?11:3);
 assert(m.art.contactTrianglesRemoved>0&&m.art.buriedTrianglesRemoved>0);
 // Envelope must not grow, nor move portals, routes or existing terrain.
 const close=(a,b)=>Math.abs(a-b)<.001;
 const check=far?[-23.772,-.444,-43.785,23.772,20.280,-29.328]:[-39.62,-.74,-37.975,39.62,33.80,-13.805];
 assert(Object.values(m.bounds).every((a,i)=>close(a,check[i])),JSON.stringify(m.bounds));
 assert(verts.every(Number.isFinite)&&norm.every(Number.isFinite)&&uv.every(Number.isFinite));
 const macro=Array.from({length:uv.length/2},(_,i)=>i*2).filter(i=>uv[i]>=4/512&&uv[i]<=123/512&&uv[i+1]>=68/512&&uv[i+1]<=123/512);
 assert(macro.length>=80,"Actual storey faces must use the new carved masonry atlas region");
 assert(m.batches.every(b=>!b.isPickable&&!b.checkCollisions&&b.isWorldMatrixFrozen));
 // The three collars are actual octagonal sloping faces outside their
 // shafts, not declared objects/metadata with no triangles. Check emitted
 // vertices in each exact band and an outward facing radial normal.
 for(const [cx,cy,cz] of r["tower gallery collar"].centers){
  let outward=0;
  for(let i=0;i<verts.length;i+=3){
   const y=verts[i+1],dx=verts[i]-cx,dz=verts[i+2]-cz,rad=Math.hypot(dx,dz),lo=far?1.25:2.1,hi=far?1.85:3.05;
   if(Math.abs(y-cy)<(far?.086:.143)&&rad>lo&&rad<hi&&(norm[i]*dx+norm[i+2]*dz)/rad>.35)outward++;
  }
  assert(outward>=8,JSON.stringify({cx,cy,cz,outward}));
 }
 if(!far){
  // Main front buttress: vertices actually project beyond the wall face
  // at z=-15.7, and their sloped outer normal has an upward component.
  let inclined=0;
  for(let i=0;i<verts.length;i+=3)if(Math.abs(verts[i]-11.34)<.33&&verts[i+2]>-15.15&&verts[i+2]<-15.05&&Math.abs(verts[i+1])<.01&&norm[i+1]>.05&&norm[i+2]>.5)inclined++;
  assert(inclined>0,"Missing outward front buttress arris");
 }else{
  assert(m.batches[0].material.albedoTexture);
  assert.equal(m.batches[1].material.albedoTexture.name,"Aurora • vitrais de chumbo e diamantes");
 }
 console.log("CASTLE_ARCHITECTURAL_DEPTH",sector,JSON.stringify(m.art));
 m.dispose();assert.equal(scene.meshes.length,0);
}
scene.dispose();e.dispose();console.log("CASTLE_ARCHITECTURAL_DEPTH_3_TOWERS_RECESSES_BOUNDS_AND_DISPOSAL_PASS");
