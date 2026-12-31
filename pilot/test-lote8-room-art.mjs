// Exact batch/triangle and footprint evidence. Decorative only; no claim
// that each book, tray or cauldron is a gameplay interactable.
import assert from "node:assert/strict";
import {NullEngine,Scene,Mesh,MeshBuilder,VertexBuffer,Vector3,Matrix} from "@babylonjs/core";
import {libraryShelfParts,libraryWritingSurface,potionStationParts,potionCabinetParts} from "./src/lote8-room-art.js";
import {potionRingData} from "./src/potion-art-profile.js";
import {academicSectors,academicPlan,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
const state={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:7,permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
const cases=[["academic-floor-5","laboratorio_de_pocoes"],["academic-floor-6","biblioteca_central"],["academic-library-mezzanine","mezanino_leitura"]];
const engine=new NullEngine(),scene=new Scene(engine);const north=MeshBuilder.CreatePlane("normal",{sideOrientation:Mesh.BACKSIDE},scene);assert.equal(north.getTotalIndices()/3,2);assert(north.getVerticesData(VertexBuffer.NormalKind).every((a,i)=>i%3!==2||a>0));north.dispose();
function within(f,p){const yaw=p.ry??0,rx=p.rx??0,mat=Matrix.RotationYawPitchRoll(yaw,rx,0);for(const x of [-p.w/2,p.w/2])for(const y of [-p.h/2,p.h/2])for(const z of [-p.d/2,p.d/2]){const v=Vector3.TransformNormal(new Vector3(x,y,z),mat);assert(Math.abs(p.x+v.x-f.x)<=f.w/2+.005,JSON.stringify({f,p,axis:"x"}));assert(Math.abs(p.z+v.z-f.z)<=f.d/2+.005,JSON.stringify({f,p,axis:"z"}));}}
const before={"academic-floor-5":14640,"academic-floor-6":24680,"academic-library-mezzanine":10324},metrics=[];let count=0,spines=0,stations=0;
try{for(const [sector,rid] of cases){const p=academicPlan(sector,state),r=p.rooms.find(r=>r.id===rid),props=p.props.filter(f=>f.x>=r.minX&&f.x<=r.maxX&&f.z>=r.minZ&&f.z<=r.maxZ);let labIndex=0,readingIndex=0,variant=0;
 for(const f of props){if(!f.solid)continue;assert(academicBlocked(sector,f.x,f.z,p));let items=[];
 if(f.kind==="lab"){
   const variant=labIndex++;
   items=potionStationParts(f,variant);assert(items.length>=82);stations++;
   const rings=items.filter(a=>a.shape==="ring");assert.equal(rings.length,5);
   assert.equal(rings.filter(a=>Math.abs(a.rx??0)>1).length,2,"two actual hollow handles");
   assert(rings.some(a=>a.mat==="brass"&&Math.abs(a.y-(f.h+.569))<.002));
   for(const a of rings){const v=potionRingData(a.diameter,a.thickness,a.tess,a.rx,a.ry);assert(v.indices.length/3===a.tess*8&&v.positions.every(Number.isFinite));}
   const top=items.find(a=>a.shape==="cylinder"&&Math.abs(a.y-(f.h+.59))<.001);
   assert(top&&Math.abs(top.w-.515)<.005&&Math.abs(top.x-(f.x-f.w*.13))<.001);
   assert.equal(top.z,f.z+f.d*(variant===0?.19:-.04),"static surface remains aligned to the actual practice bowl");
 }
 if(sector==="academic-floor-5"&&f.kind==="cabinet"){items=potionCabinetParts(f);assert(items.length>=60);}
 if(f.kind==="monumental-stack"){items=libraryShelfParts(f,{double:true,variant:variant++});const faces=items.filter(a=>a.shape==="face"&&a.rx===undefined&&a.mat!=="brass").length;assert(faces>=32);spines+=faces;}
 if(f.kind==="shelf"){items=libraryShelfParts(f,{variant:variant++});assert(items.filter(a=>a.shape==="face").length>=28);spines+=items.filter(a=>a.shape==="face").length;}
 if(f.kind==="reading"||f.kind==="monumental-reading"){const i=f.kind==="reading"?readingIndex++:-1;if(r.kind==="library"&&f.kind==="reading"&&(i===0||i===2)){items=libraryShelfParts({...f,kind:"shelf",h:1.80,d:f.d*.84},{variant:i});spines+=items.filter(a=>a.shape==="face").length;}else items=libraryWritingSurface(f);}
 for(const a of items){within(f,a);count++;}}
 const s=makeAcademicSector(scene,sector,state),m=s.stats;assert(m.batches<=11&&m.triangles<(sector==="academic-floor-5"?26500:25000));assert(m.surfaceTextures===4&&scene.lights.length===0);
 if(sector==="academic-floor-5"){const material=scene.materials.find(m=>m.name===sector+"-latao");assert(material?.diffuseTexture?.name===sector+"-surface-woven");assert(m.triangles<=26500);}assert.equal(m.batches,s.root.getChildMeshes(false).length);assert.equal(m.triangles,s.root.getChildMeshes(false).reduce((n,m)=>n+m.getTotalIndices()/3,0));const art=m.roomSetPieces[rid];if(sector==="academic-floor-5"){for(let i=0;i<4;i++)assert(art.includes("l8-potion-station-"+i));assert(art.includes("l8-apothecary-cabinet"));}else for(const key of ["l8-library-dense-spines","l8-double-faced-library-spines","l8-library-writing-inlay"])assert(art.includes(key));metrics.push({sector,prev:before[sector],actual:m.triangles,batches:m.batches,details:m.roomDetailCompositions[rid]});assert(s.dispose().disposed);await new Promise(r=>setTimeout(r,0));assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);}
 assert.equal(stations,4);assert(spines>250);console.log("LOTE8_MODEL_ROOM_REAL_MESH_FOOTPRINT_BATCH_DISPOSAL_PASS",JSON.stringify({count,spineFaceCount:spines,stations,metrics}));
}finally{scene.dispose();engine.dispose();}
