import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,VertexBuffer} from '@babylonjs/core';
import {ATRIUM_ENVELOPE_BOUNDS,ATRIUM_ENVELOPE_LEVELS,atriumMasonryPixels,atriumEnvelopeVisibility,mountAtriumEnvelope} from './src/lote8-atrium-envelope.js';
import {mountLote8Atrium} from './src/lote8-atrium.js';
import {blocked} from './src/reception.js';
assert.equal(ATRIUM_ENVELOPE_LEVELS.length,8);assert.equal(new Set(ATRIUM_ENVELOPE_LEVELS.map(l=>l.name)).size,8);assert(new Set(ATRIUM_ENVELOPE_LEVELS.map(l=>l.glass)).size>=5);
const tex=atriumMasonryPixels(),again=atriumMasonryPixels();assert.equal(tex.size,128);assert.deepEqual(tex.albedo,again.albedo);assert.deepEqual(tex.normal,again.normal);assert(tex.albedo.some((v,i)=>i%4===0&&v<180));assert(tex.normal.some((v,i)=>i%4===0&&v!==128));
// All grounded envelope pier bases are inside established solid side walls,
// not portal openings, and stair route coordinates remain independent.
for(const side of [-1,1])for(const z of [-56.35,-48.42,-41.72])assert(blocked(side*14.35,z));
const p={x:0,y:0,z:-49};assert.deepEqual(atriumEnvelopeVisibility(p,{x:0,y:18,z:-25}),{west:true,east:true,roof:true,front:false});assert.deepEqual(atriumEnvelopeVisibility(p,{x:18,y:30,z:-48}),{west:true,east:false,roof:false,front:true});assert.deepEqual(atriumEnvelopeVisibility({x:0,z:-20},{x:0,y:18,z:-25}),{west:false,east:false,roof:false,front:false});
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode('test-hall',scene);const initial={meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,nodes:scene.transformNodes.length,lights:scene.lights.length};
for(let cycle=0;cycle<2;cycle++){
 const env=mountAtriumEnvelope(scene,parent,{normalMap:true});assert.equal(scene.textures.length,2);assert(env.snapshot().normalMapEnabled);assert.equal(env.snapshot().activeBatches,0);assert.equal(scene.lights.length,0);
 for(const m of env.root.getChildMeshes().filter(m=>!m.name.startsWith('Átrio • ala '))){assert(!m.isPickable&&!m.checkCollisions&&m.isVerticesDataPresent(VertexBuffer.ColorKind));const bb=m.getBoundingInfo().boundingBox;
  assert(bb.minimumWorld.x>=ATRIUM_ENVELOPE_BOUNDS.minX-.02&&bb.maximumWorld.x<=ATRIUM_ENVELOPE_BOUNDS.maxX+.02,`${m.name} x`);
  assert(bb.minimumWorld.z>=ATRIUM_ENVELOPE_BOUNDS.minZ-.02&&bb.maximumWorld.z<=ATRIUM_ENVELOPE_BOUNDS.maxZ+.02,`${m.name} z`);
  assert(bb.minimumWorld.y>=ATRIUM_ENVELOPE_BOUNDS.minY-.02&&bb.maximumWorld.y<=ATRIUM_ENVELOPE_BOUNDS.maxY+.02,`${m.name} y`);
 }
 env.updateView(p,{x:0,y:18,z:-25});const near=env.snapshot();assert(near.centralEnvelope.activeBatches<=10&&near.centralEnvelope.activeTriangles<30000);assert(near.centralEnvelope.estimatedVertexIndexBytes<5*1024*1024);assert(near.activeBatches<=16&&near.activeTriangles<44000);
 env.updateView({x:0,y:0,z:-40},{x:0,y:18,z:-25});const far=env.snapshot();assert(far.centralEnvelope.activeTriangles<near.centralEnvelope.activeTriangles*.8);assert(far.centralEnvelope.activeBatches===near.centralEnvelope.activeBatches);assert(far.activeTriangles<near.activeTriangles*.8);
 env.updateView(p,{x:18,y:30,z:-48});assert(!env.snapshot().visibility.east&&!env.snapshot().visibility.roof&&env.snapshot().visibility.front);
 env.dispose();env.dispose();assert.deepEqual({meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,nodes:scene.transformNodes.length,lights:scene.lights.length},initial);
 console.log('ATRIUM_ENVELOPE_PROFILE',JSON.stringify({near,far}));
}
const full=mountLote8Atrium(scene,parent);full.updateView(p,{x:0,y:18,z:-25});const s=full.snapshot();assert.equal(s.activeBatches,s.coreActiveBatches+s.envelope.activeBatches);assert(s.coreActiveBatches-Math.max(0,s.gates.filter(g=>g.visible).length-1)+s.envelope.centralEnvelope.activeBatches<=13&&s.lights===0&&s.textureCount===2);assert(s.triangles.near+s.envelope.centralEnvelope.activeTriangles+s.gateTriangles<46000);assert(s.activeBatches<=23&&s.gates.length===6&&s.triangles.near+s.envelope.activeTriangles+s.gateTriangles<60000);full.dispose();assert.deepEqual({meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,nodes:scene.transformNodes.length,lights:scene.lights.length},initial);engine.dispose();
console.log('LOTE8_ATRIUM_ENCLOSED_ARCHES_WEST_GALLERIES_VAULT_LOCAL_AO_NORMAL_LOD_CUTAWAY_RESOURCE_PASS');
