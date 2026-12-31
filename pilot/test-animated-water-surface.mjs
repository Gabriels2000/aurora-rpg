import assert from "node:assert/strict";
import {NullEngine,Scene,MeshBuilder,StandardMaterial,VertexBuffer} from "@babylonjs/core";
import {waterSample,waterTileBytes,mapWaterUV,waterNearby,createWaterMotion,WATER_FLOW_PROFILES} from "./src/animated-water-surface.js";
import {makeGreenhouseGarden,gardenBlocked} from "./src/greenhouse-garden.js";
for(const kind of ["canal","lake","fountain"]){
 const bytes=waterTileBytes(kind);assert.equal(bytes.length,128*128*4);assert.deepEqual(bytes,waterTileBytes(kind));
 for(let k=0;k<=16;k++){const x=k/16;assert.deepEqual(waterSample(kind,x,0),waterSample(kind,x,1));assert.deepEqual(waterSample(kind,0,x),waterSample(kind,1,x));}
 let min=255,max=0;for(let i=0;i<bytes.length;i+=4){min=Math.min(min,bytes[i+2]);max=Math.max(max,bytes[i+2]);assert.equal(bytes[i+3],255);}
 assert(max-min>40,"visible moving tonal features");
}
for(const kind of ["lake","fountain"]){const b=waterTileBytes(kind);assert(Array.from({length:b.length/4},(_,i)=>i*4).some(i=>b[i]>b[i+2]),"a bounded warm painted crest exists");}
assert(Math.abs(WATER_FLOW_PROFILES.canal.v)>Math.abs(WATER_FLOW_PROFILES.lake.v));
const engine=new NullEngine(),scene=new Scene(engine),mat=new StandardMaterial("test water",scene);
const canal=MeshBuilder.CreateGround("canal",{width:4,height:14},scene);canal.position.set(-7.5,0,-3);canal.material=mat;mapWaterUV(canal,"canal");
const c=canal.getVerticesData(VertexBuffer.UVKind);assert(Math.max(...c.filter((_,i)=>i%2))-Math.min(...c.filter((_,i)=>i%2))>4);
const basin=MeshBuilder.CreateCylinder("fountain",{diameter:1.5,height:.035,tessellation:8},scene);basin.material=mat;mapWaterUV(basin,"fountain");const uv=basin.getVerticesData(VertexBuffer.UVKind);
assert(uv.every((v,i)=>i%2||Math.abs(v-.37)<.000001));assert(Math.max(...uv.filter((_,i)=>i%2))>.70);
const ctl=createWaterMotion(scene,mat,"canal"),tex=mat.diffuseTexture;
const m0=Array.from(tex.getTextureMatrix().m);ctl.update(0,true);ctl.update(50,true);assert.equal(ctl.snapshot().updates,0);ctl.update(100,true);assert.equal(ctl.snapshot().updates,1);assert(tex.vOffset>0&&tex.vOffset<1);assert.notDeepEqual(Array.from(tex.getTextureMatrix().m),m0,"actual UV transformation changes");
const before=ctl.snapshot();ctl.update(200,false);ctl.update(10000,false);assert.equal(ctl.snapshot().updates,before.updates);assert.equal(tex.vOffset,before.v);ctl.update(10100,true);assert.equal(ctl.snapshot().updates,before.updates);ctl.update(10200,true);assert.equal(ctl.snapshot().updates,before.updates+1);
ctl.dispose();assert.equal(mat.diffuseTexture,null);assert.equal(scene.textures.length,0);canal.dispose();basin.dispose();mat.dispose();
const g=makeGreenhouseGarden(scene),rootMeshes=g.root.getChildMeshes(false),tris=rootMeshes.reduce((s,m)=>s+m.getTotalIndices()/3,0);
assert.equal(rootMeshes.length,11);assert.equal(tris,39584);assert.equal(scene.lights.length,0);
const waterMesh=rootMeshes.find(m=>m.name==="Jardins • Canal");assert(waterMesh&&!waterMesh.checkCollisions&&!waterMesh.isPickable);
const initial=g.waterStatus();assert.equal(initial.canal.sources.filter(s=>s.kind==="canal").length,4);assert.equal(initial.canal.sources.filter(s=>s.kind==="fountain").length,2);
const safe={x:0,z:0},bridge={x:0,z:-51.05};assert(!gardenBlocked(safe.x,safe.z)&&!gardenBlocked(bridge.x,bridge.z));
g.updateReserve(safe,0);g.updateReserve(safe,200);assert(g.waterStatus().canal.active);assert(g.waterStatus().canal.updates>0);assert.equal(g.waterStatus().lake,null);const flow=g.waterStatus().canal.v;
g.updateReserve(bridge,400);g.updateReserve(bridge,600);const deep=g.waterStatus();assert.equal(deep.canal.active,false);assert.equal(deep.canal.v,flow);assert(deep.lake.active&&deep.lake.updates>0);assert.equal(g.reserveStatus().groups,3);assert.equal(g.reserveStatus().triangles,11188);
const lakeMesh=scene.meshes.find(m=>m.name==="Jardins · lago água");assert(lakeMesh&&!lakeMesh.checkCollisions&&!lakeMesh.isPickable);assert(!lakeMesh.material.isFrozen,"UV matrix must update");assert.equal(lakeMesh.material.diffuseTexture.name,"Aurora • água animada lake");
g.updateReserve(safe,800);assert.equal(g.waterStatus().lake,null);assert(!scene.textures.some(t=>t.name==="Aurora • água animada lake"));
g.root.setEnabled(false);const stopped=g.waterStatus().canal.updates;g.updateReserve(safe,1000);g.updateReserve(safe,1200);assert.equal(g.waterStatus().canal.updates,stopped);g.root.setEnabled(true);
g.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);assert.equal(scene.lights.length,0);
scene.dispose();engine.dispose();console.log("GARDEN_WATER_TILE_PERIODIC_RADIAL_FLOW_CADENCE_DISTINCT_SPEED_STREAM_DISPOSAL_EXACT_EXPANDED_RESERVE_GEOMETRY_PASS",JSON.stringify({garden:{batches:11,triangles:39584},lake:{batches:3,triangles:11188},canals:4,fountainSurfaces:2,textureMiB:1/6,deep}));
