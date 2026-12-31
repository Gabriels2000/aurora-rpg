import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode,VertexBuffer} from '@babylonjs/core';
import {mountLote8Atrium} from './src/lote8-atrium.js';
import {ATRIUM_ELEVATIONS} from './src/lote8-vertical-nav.js';
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode('hall',scene),a=mountLote8Atrium(scene,parent);
const near=a.root.getChildMeshes().find(m=>m.name==='Átrio near • estrutura'),far=a.root.getChildMeshes().find(m=>m.name==='Átrio far • estrutura');
const env=a.root.getChildMeshes().find(m=>m.name==='Átrio • west-near cantaria');
assert(near&&far&&env);
assert.strictEqual(near.material.diffuseTexture,env.material.diffuseTexture);
assert.strictEqual(far.material.diffuseTexture,env.material.diffuseTexture);
assert.equal(scene.textures.length,2);assert.equal(scene.lights.length,0);
const uv=near.getVerticesData(VertexBuffer.UVKind);
assert(uv.some(v=>v < -10)); // actual world-space masonry projection
assert(uv.some(v=>v>3));
const p=near.getVerticesData(VertexBuffer.PositionKind),n=near.getVerticesData(VertexBuffer.NormalKind),levels=[];
for(let i=2;i<8;i++){
 const y=ATRIUM_ELEVATIONS[i];let c=0;
 for(let j=0;j<p.length;j+=3)if(Math.abs(p[j+2]+56.632)<.0001&&p[j+1]>y&&p[j+1]<y+1.6){assert(n[j+2]>.99);c++;}
 assert(c>=24,`door relief missing on level ${i+1}`);levels.push([i+1,c]);
}
assert.equal(a.snapshot().triangles.near,15148);
assert.equal(a.snapshot().triangles.far,12732);
assert.equal(a.snapshot().coreBatches,10);
a.dispose();assert.equal(scene.textures.length,0);assert.equal(scene.lights.length,0);engine.dispose();
console.log('ATRIUM_SURFACE_ART_SHARED_MASONRY_LEVEL_RELIEF_PASS',JSON.stringify(levels));
