import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,VertexBuffer,MeshBuilder} from '@babylonjs/core';
import {ATRIUM_LEVELS,ATRIUM_LOD,ATRIUM_BOUNDS,atriumViewState,atriumConnectionEvidence,mountLote8Atrium,paintAtriumTread} from './src/lote8-atrium.js';
import {GRAND_STAIR,grandStairHeight,grandStairLandingAvailable,staircaseLandings,grandStairReturn} from './src/grand-staircase.js';
import {blocked,plan} from './src/reception.js';
import {canAccessAcademicSector} from './src/academic-sectors.js';
assert.equal(ATRIUM_LEVELS.length,8);assert.equal(ATRIUM_LEVELS[0].height,0);assert.equal(ATRIUM_LEVELS[1].height,2.86);
assert(ATRIUM_LEVELS.slice(2).every(l=>l.walkable===false&&l.access.includes('sequential canonical permission')));
for(let i=1;i<8;i++)assert(ATRIUM_LEVELS[i].height>ATRIUM_LEVELS[i-1].height);
assert.equal(atriumConnectionEvidence().length,2);
for(const a of staircaseLandings){
 assert.equal(plan.anchors[a.id],a);assert.equal(a.destination,'academic-floor-2');
 assert(grandStairLandingAvailable(a,a.x,a.z));assert(!grandStairLandingAvailable(a,a.x,-50));
 let prev=0;
 for(let z=-48.4;z>=a.z;z-=.025){assert(!blocked(a.x,z));const h=grandStairHeight(a.x,z);assert(h>=prev-1e-7&&h-prev<.014);prev=h;}
 for(let z=a.z;z<-49.6;z+=.08)for(const dx of [-2.37,2.37])assert(blocked(a.x+dx,z));
 // Stored X/Z is sufficient to resolve the legacy physical height; no new
 // vertical save value or stacked-floor navigation is fabricated.
 const serialized=JSON.parse(JSON.stringify({room:'hall',x:a.x,z:a.z}));
 assert.equal(grandStairHeight(serialized.x,serialized.z),2.86);
 for(const [lo,hi] of ATRIUM_LEVELS[1].gallery.segments)assert(hi<a.x-GRAND_STAIR.railOuter||lo>a.x+GRAND_STAIR.railOuter);
}
assert.equal(grandStairHeight(grandStairReturn.x,grandStairReturn.z),2.86);
const state={questStep:6,registration:5,spellUnlocked:true,selectedHouse:'Aurora',prepared:true,litLanterns:['lantern1','lantern2','lantern3']};
assert(canAccessAcademicSector('academic-floor-2',state));assert(!canAccessAcademicSector('academic-floor-2',{...state,registration:4}));assert(!canAccessAcademicSector('academic-floor-3',state));
assert.equal(atriumViewState({x:0,z:-34},{x:0,z:-20}),'hidden');
assert.equal(atriumViewState({x:0,z:-40},{x:0,z:-20}),'far');
assert.equal(atriumViewState({x:0,z:-50},{x:0,z:-32}),'near');
assert.equal(atriumViewState({x:0,z:-50},{x:0,z:-65}),'hidden');
assert.equal(atriumViewState({x:20,z:-50},{x:0,z:-32}),'hidden');
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode('existing hall',scene);
const sample=MeshBuilder.CreateBox('tread contrast unit',{size:1},scene);sample.setVerticesData(VertexBuffer.ColorKind,new Float32Array(sample.getTotalVertices()*4).fill(1));paintAtriumTread(sample);const c=sample.getVerticesData(VertexBuffer.ColorKind),n=sample.getVerticesData(VertexBuffer.NormalKind);for(let i=0,j=0;i<n.length;i+=3,j+=4)assert(Math.abs(c[j]-(n[i+1]>.5?1:n[i+1]<-.5?.76:.86))<1e-6);sample.dispose();
const baseline={meshes:scene.meshes.length,materials:scene.materials.length,lights:scene.lights.length,textures:scene.textures.length,nodes:scene.transformNodes.length};
for(let cycle=0;cycle<2;cycle++){
 const atrium=mountLote8Atrium(scene,parent);const first=atrium.snapshot();
 assert.equal(first.coreBatches,10);assert.equal(first.totalBatches,first.coreBatches+first.envelope.batches);assert.equal(first.activeBatches,0);assert(first.triangles.near<=ATRIUM_LOD.maxTriangles);assert(first.triangles.far<first.triangles.near);
 assert.equal(scene.lights.length,baseline.lights);assert.equal(scene.textures.length,baseline.textures+2);
 let estimatedVertexIndexBytes=0;
 for(const mesh of atrium.root.getChildMeshes().filter(m=>/^Átrio (near|far) •|^Átrio • portões/.test(m.name))){
  estimatedVertexIndexBytes+=4*(mesh.getTotalIndices()+mesh.getVerticesDataKinds().reduce((n,k)=>n+mesh.getVerticesData(k).length,0));
  assert(mesh.isVerticesDataPresent(VertexBuffer.ColorKind));assert(!mesh.checkCollisions&&!mesh.isPickable);assert.equal(mesh.subMeshes.length,1);
  const bb=mesh.getBoundingInfo().boundingBox;
  assert(bb.minimumWorld.x>=ATRIUM_BOUNDS.minX-.01&&bb.maximumWorld.x<=ATRIUM_BOUNDS.maxX+.01);
  assert(bb.minimumWorld.z>=ATRIUM_BOUNDS.minZ-.01&&bb.maximumWorld.z<=ATRIUM_BOUNDS.maxZ+.05);
  assert(bb.minimumWorld.y>=ATRIUM_BOUNDS.minY-.01&&bb.maximumWorld.y<=ATRIUM_BOUNDS.maxY+.01);
 }
 assert(estimatedVertexIndexBytes<3*1024*1024); // includes six independently gated level pairs; original near core triangle gate retained
 assert.equal(atriumViewState({x:0,z:-50},{x:25,z:-49}),'hidden');
 for(const [p,c,expected] of [[{x:0,z:-40},{z:-20},'far'],[{x:-7.7,z:-55.35},{z:-40},'near'],[{x:0,z:-49},{z:-60},'hidden'],[{x:0,z:-49},{z:-31},'near']]){
  atrium.updateView(p,c);assert.equal(atrium.snapshot().state,expected);assert.equal(atrium.snapshot().coreActiveBatches,expected==='hidden'?0:8);assert(atrium.snapshot().activeBatches<=23);
 }
 atrium.setVerticalAccess(true);assert.equal(atrium.snapshot().coreActiveBatches,7);atrium.updateView({x:11.34,y:4,z:-52},{x:25,z:-58});assert.equal(atrium.snapshot().state,'near');atrium.setVerticalAccess(false);assert.equal(atrium.snapshot().coreActiveBatches,8);
 console.log('ATRIUM_RESOURCE_PROFILE',JSON.stringify({...atrium.snapshot(),estimatedVertexIndexBytes}));atrium.dispose();atrium.dispose();
 assert.deepEqual({meshes:scene.meshes.length,materials:scene.materials.length,lights:scene.lights.length,textures:scene.textures.length,nodes:scene.transformNodes.length},baseline);
}
engine.dispose();console.log('LOTE8_ATRIUM_8_LEVELS_PHYSICAL_LEGACY_LANDINGS_LOD_RESOURCE_DISPOSAL_PASS');
