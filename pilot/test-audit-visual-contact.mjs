import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Mesh,MeshBuilder,NullEngine,Scene,TransformNode,VertexBuffer,PBRMaterial} from '@babylonjs/core';
import {classifyAmberGlass,lanternLookup,mountLanternGlass} from './src/audit-lantern-glass.js';
import {createSoleContactTable,citizenBodyBlocksStep} from './src/audit-citizen-contact.js';
const b=readFileSync(new URL('./public/assets/aurora_academy_courtyard.glb',import.meta.url)),n=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+n)),bin=b.subarray(28+n);
const mid=d.materials.findIndex(m=>m.name==='Amber window glass'),i=d.meshes.findIndex(m=>m.primitives.some(p=>p.material===mid)),p=d.meshes[i].primitives.find(p=>p.material===mid),node=d.nodes.find(n=>n.mesh===i);
const a=d.accessors[p.attributes.POSITION],v=d.bufferViews[a.bufferView],ind=d.accessors[p.indices],iv=d.bufferViews[ind.bufferView];
const values=[],pts=[],indices=[];
assert.equal(a.componentType,5122);assert(a.normalized);assert.equal(ind.componentType,5123);
for(let k=0;k<a.count;k++){const at=(v.byteOffset||0)+(a.byteOffset||0)+k*(v.byteStride||6),xyz=[0,1,2].map(j=>Math.max(-1,bin.readInt16LE(at+2*j)/32767));values.push(...xyz);const [x,y,z]=xyz.map((v,j)=>v*node.scale[j]+node.translation[j]);pts.push({x,y,z:-z});}
for(let k=0;k<ind.count;k++)indices.push(bin.readUInt16LE((iv.byteOffset||0)+(ind.byteOffset||0)+k*2));
const info=classifyAmberGlass(indices,pts);assert.deepEqual(info.counts,[1486,108,108,108]);
assert.equal(classifyAmberGlass(indices.slice(3),pts),null);
for(let bits=0;bits<8;bits++){const lit=[1,2,3].filter(i=>bits&(1<<(i-1))).map(i=>'lantern'+i),mask=lanternLookup(lit);assert.equal(mask[0],255);for(let i=1;i<=3;i++)assert.equal(mask[i*4],lit.includes('lantern'+i)?255:0);}
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('actual GLB root',scene);root.scaling.z=-1;
const m=new Mesh('actual amber glass',scene);m.parent=root;m.position.set(...node.translation);m.scaling.set(...node.scale);m.setVerticesData(VertexBuffer.PositionKind,new Float32Array(values));m.setIndices(indices);m.material=new PBRMaterial('Amber window glass',scene);
const g=mountLanternGlass(m,scene,[]);assert(g);assert.equal(g.stats().drawGroups,1);assert.equal(m.getTotalIndices(),indices.length);
g.sync(['lantern1']);assert.equal(g.stats().lit,'100');g.sync(['lantern1','lantern2','lantern3']);assert.equal(g.stats().lit,'111');g.sync([]);assert.equal(g.stats().lit,'000');assert.equal(m.getTotalIndices(),indices.length);
const cyl=MeshBuilder.CreateCylinder('boot leg',{diameterTop:.19,diameterBottom:.23,height:.34,tessellation:8},scene);cyl.position.y=-.13;
const shoe=MeshBuilder.CreateBox('boot',{width:.24,height:.16,depth:.34},scene);shoe.position.set(0,-.30,.055);
const boot=Mesh.MergeMeshes([cyl,shoe],true,true),verts=boot.getVerticesData(VertexBuffer.PositionKind),sole=createSoleContactTable(verts);
let minContact=Infinity,maxContact=-Infinity;
for(let t=-.32;t<=.321;t+=.001){
 let low=Infinity;for(let j=0;j<verts.length;j+=3)low=Math.min(low,verts[j+1]*Math.cos(t)-verts[j+2]*Math.sin(t)+sole(t));
 minContact=Math.min(minContact,low);maxContact=Math.max(maxContact,low);assert(low>=-.00001&&low<.003);
}
const npc=[{x:0,z:0,kind:'student'}];assert(citizenBodyBlocksStep({x:.8,z:0},{x:.4,z:0},npc));assert(!citizenBodyBlocksStep({x:.3,z:0},{x:.5,z:0},npc));assert(!citizenBodyBlocksStep({x:.8,z:0},{x:.8,z:.4},npc));
scene.dispose();engine.dispose();console.log('AURORA_AUDIT_VISUAL_CONTACT_PASS',JSON.stringify({lampTriangles:info.counts,drawGroups:1,maskBytes:16,bootSamples:641,minContact,maxContact}));
