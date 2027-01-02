import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {outdoorDistricts,makeOutdoorDistrict} from "./src/outdoor-districts.js";
import {makeCloisterCourt} from "./src/cloister-court.js";
import {makeCastleExterior} from "./src/castle-exterior.js";
// Verify actual emitted geometry, not a screenshot or text match. Before
// this fix the two differently tinted broad floors shared y=0 (4 triangles
// fighting for the same depth); now ONLY the two lawn top triangles are y=0.
const engine=new NullEngine(),scene=new Scene(engine);
function broadAtZero(mesh){
 const pos=mesh.getVerticesData(VertexBuffer.PositionKind),idx=mesh.getIndices(),colors=mesh.getVerticesData(VertexBuffer.ColorKind),matches=[];
 for(let i=0;i<idx.length;i+=3){
  const [a,b,c]=[idx[i],idx[i+1],idx[i+2]],p=[a,b,c].map(n=>[pos[n*3],pos[n*3+1],pos[n*3+2]]);
  if(p.some(v=>Math.abs(v[1])>.0005))continue;
  const area=Math.abs((p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[2][0]-p[0][0])*(p[1][2]-p[0][2]))/2;
  if(area>200)matches.push({area,color:Array.from(colors.slice(a*4,a*4+3))});
 }
 return matches;
}
const results=[];
for(const [id,create] of [...outdoorDistricts.map(d=>[d.id,()=>makeOutdoorDistrict(scene,d.id)]),["cloister",()=>makeCloisterCourt(scene)]]){
 const sector=create();const mesh=sector.root.getChildMeshes().find(m=>id==="cloister"?m.name==="Claustro | cantaria e jardins":m.name.endsWith(" | ground"));assert(mesh,id);
 const matches=broadAtZero(mesh);
 assert.equal(matches.length,2,id+" physical lawn plane must have just two unambiguous broad top triangles");
 assert.deepEqual(matches[0].color,matches[1].color,id+" lawn must not mix slate and moss at the same depth");
 assert(matches[0].color[1]>matches[0].color[0]&&matches[0].color[1]>matches[0].color[2],id+" top must be green grass");
 assert.equal(sector.stats.batches,7);assert(sector.stats.triangles<(id==="cloister"?14000:9000));assert.equal(scene.lights.length,0);
 results.push({id,broadTopTriangles:matches.length,stats:sector.stats});sector.dispose();assert.equal(scene.meshes.length,0);
}
const court=makeCastleExterior(scene,{sector:"court"}),garden=makeCastleExterior(scene,{sector:"garden"}),tris=s=>s.batches.reduce((n,m)=>n+m.getTotalIndices()/3,0);
assert.equal(tris(court),2197);assert.equal(tris(garden),1561);assert(tris(garden)<tris(court)*.75);assert.equal(court.batches.length,2);assert.equal(garden.batches.length,2);
results.push({court:tris(court),distant:tris(garden),bounds:court.bounds});court.dispose();garden.dispose();scene.dispose();engine.dispose();
console.log("OUTDOOR_ART_REAL_GEOMETRY_NO_COPLANAR_LAWN_DEPTH_FIGHT_SHARED_LOD_BUDGET_PASS",JSON.stringify(results));
