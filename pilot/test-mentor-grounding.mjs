import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,Mesh,TransformNode,StandardMaterial,VertexBuffer} from "@babylonjs/core";
import {inspectMentorDais,stripMentorDais} from "./src/mentor-grounding.js";
// Decode the actual checked-in optimized shared-teal primitive, including
// KHR_mesh_quantization and its original node transform.
const file=readFileSync(new URL("./public/assets/aurora_academy_courtyard.glb",import.meta.url));
assert.equal(file.toString("ascii",0,4),"glTF");const len=file.readUInt32LE(12),doc=JSON.parse(file.toString("utf8",20,20+len)),bin=file.subarray(20+len+8);
const materialIndex=doc.materials.findIndex(m=>m.name==="Teal rune glass");
const meshIndex=doc.meshes.findIndex(m=>m.primitives.some(p=>p.material===materialIndex));
const prim=doc.meshes[meshIndex].primitives.find(p=>p.material===materialIndex),node=doc.nodes.find(n=>n.mesh===meshIndex);
const pos=doc.accessors[prim.attributes.POSITION],pv=doc.bufferViews[pos.bufferView],ind=doc.accessors[prim.indices],iv=doc.bufferViews[ind.bufferView];
assert.equal(pos.componentType,5122);assert(pos.normalized);assert.equal(ind.componentType,5123);assert.equal(ind.count,1620);
const values=[],positions=[],indices=[];
for(let i=0;i<pos.count;i++){const at=(pv.byteOffset||0)+(pos.byteOffset||0)+i*(pv.byteStride||6),v=[0,1,2].map(k=>Math.max(-1,bin.readInt16LE(at+2*k)/32767));values.push(...v);positions.push({x:v[0]*node.scale[0]+node.translation[0],y:v[1]*node.scale[1]+node.translation[1],z:-(v[2]*node.scale[2]+node.translation[2])});}
for(let i=0;i<ind.count;i++)indices.push(bin.readUInt16LE((iv.byteOffset||0)+(ind.byteOffset||0)+2*i));
const expected=inspectMentorDais(indices,positions);assert.equal(expected.status,"verified");assert.equal(expected.removed,216);assert.equal(expected.retained,324);assert.equal(expected.partial,0);assert.equal(expected.indices.length,972);
const changed=indices.slice();changed.pop();changed.pop();changed.pop();const reject=inspectMentorDais(changed,positions);assert.equal(reject.status,"unverified");assert.equal(reject.removed,0);assert.equal(reject.indices,undefined);
const mixed=positions.map(p=>({...p}));const daisIndex=indices.find(i=>Math.hypot(mixed[i].x,mixed[i].z+1.5)<1.75&&mixed[i].y>=-.005&&mixed[i].y<.125);assert(Number.isInteger(daisIndex));mixed[daisIndex].x+=20;const fail=inspectMentorDais(indices,mixed);assert.equal(fail.status,"unverified");assert.equal(fail.removed,0);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("courtyard root",scene);
parent.scaling.z=-1;
const mesh=new Mesh("actual quantized teal primitive",scene);mesh.parent=parent;mesh.position.set(...node.translation);mesh.scaling.set(...node.scale);mesh.setVerticesData(VertexBuffer.PositionKind,new Float32Array(values));mesh.setIndices(indices);
const material=new StandardMaterial("Teal rune glass",scene);mesh.material=material;
const audit=stripMentorDais(mesh,{x:0,z:-1.5});assert.equal(audit.status,"removed");assert.equal(audit.removed,216);assert.equal(audit.retained,324);assert.equal(audit.partial,0);assert.deepEqual(Array.from(mesh.getIndices()),expected.indices);assert.equal(mesh.getTotalVertices(),pos.count);assert.equal(mesh.material,material);assert.equal(mesh.subMeshes.length,1);
const modified=new Mesh("unverified shared geometry",scene);modified.parent=parent;modified.position.set(...node.translation);modified.scaling.set(...node.scale);modified.material=material;modified.setVerticesData(VertexBuffer.PositionKind,new Float32Array(values));modified.setIndices(changed);assert.equal(stripMentorDais(modified,{x:0,z:-1.5}).status,"unverified");assert.deepEqual(Array.from(modified.getIndices()),changed);
const other=new Mesh("unrelated",scene);other.material=new StandardMaterial("Academy stone",scene);other.setVerticesData(VertexBuffer.PositionKind,new Float32Array(values));other.setIndices(indices);
assert.equal(stripMentorDais(other,{x:0,z:-1.5}).status,"not-shared-material");assert.equal(other.getTotalIndices(),1620);
scene.dispose();engine.dispose();console.log("MENTOR_DAIS_ACTUAL_GLB_216_TRIANGLES_ONLY_324_SHARED_RETAINED_GUARD_PASS",JSON.stringify(audit));
