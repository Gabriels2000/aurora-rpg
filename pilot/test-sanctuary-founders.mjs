import assert from 'node:assert/strict';
import {NullEngine,Scene,StandardMaterial} from '@babylonjs/core';
import {layer} from './src/scales/kit.js';
import {drawSanctuaryFounder} from './src/sanctuary-founder.js';
import {sanctuaryProps} from './src/sanctuary-plan.js';
const e=new NullEngine(),scene=new Scene(e),mat=new StandardMaterial('founder-test',scene),report=[];
const monuments=sanctuaryProps.filter(x=>x.type==='founder');assert.equal(monuments.length,3);
for(let i=0;i<3;i++){
 const p=layer(scene,null,'stone',mat),g=layer(scene,null,'emblem',mat),f=layer(scene,null,'ring',mat);
 drawSanctuaryFounder({props:p,glow:g,floor:f,x:0,y:0,z:0,index:i});
 const meshes=[p,g,f].map(x=>x.finish()),bounds=meshes[0].getBoundingInfo().boundingBox,min=bounds.minimumWorld,max=bounds.maximumWorld;
 assert.equal(min.x,-2.7);assert.equal(max.x,2.7);assert(min.z>=-2&&max.z<=2);
 assert(min.y===0&&max.y>8.2&&max.y<=8.3);
 assert(meshes.every(m=>m.getVerticesData('position').every(Number.isFinite)&&m.getVerticesData('normal').every(Number.isFinite)&&m.getVerticesData('uv').length===2*m.getTotalVertices()));
 assert(meshes[0].getVerticesData("color").every((v,n)=>Number.isFinite(v)&&v>=0&&v<=1),"stone pigments must remain normalized, even on tall sculptures");
 const n=meshes.reduce((sum,m)=>sum+m.getTotalIndices()/3,0);
 report.push({index:i,triangles:n,height:max.y,footprint:[max.x-min.x,max.z-min.z]});
 meshes.forEach(m=>m.dispose());
}
assert.equal(new Set(report.map(r=>r.triangles)).size,3);assert(report.reduce((sum,r)=>sum+r.triangles,0)<=3910);
assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);
console.log('SANCTUARY_THREE_ANONYMOUS_SCULPTED_FIGURES_FOOTPRINT_BOUNDS_DISTINCT_GEOMETRY_PASS',JSON.stringify(report));
scene.dispose();e.dispose();
