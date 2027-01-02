import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,VertexBuffer,Vector3} from "@babylonjs/core";
import {mountHybridProfessorRig,HYBRID_PROFESSOR_BUDGET} from "./src/lote8-hybrid-professor.js";
import {createHybridProfessorAdapter,HYBRID_PROFESSOR_BINDING} from "./src/lote8-hybrid-professor-adapter.js";
import {createFacultyRoster,createStudentRoster} from "./src/school-population.js";
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("prototype scene",scene);
const counts=()=>({mesh:scene.meshes.length,material:scene.materials.length,texture:scene.textures.length,transform:scene.transformNodes.length});
const before=counts();
assert.equal(createFacultyRoster().length,36);assert.equal(createStudentRoster().length,192);
assert.equal(HYBRID_PROFESSOR_BINDING,null);
const adapter=createHybridProfessorAdapter(scene,parent,{roster:createFacultyRoster()});
const active=createFacultyRoster().slice(0,4).map(person=>({person,x:0,z:0}));
assert.equal(adapter.render(active),active);assert.deepEqual(counts(),before);assert(!adapter.snapshot().active);adapter.dispose();
const rig=mountHybridProfessorRig(scene,parent);const first=rig.snapshot();assert.equal(first.identity,null);assert.equal(first.groups,11);assert(first.triangles<=HYBRID_PROFESSOR_BUDGET.triangles);assert.equal(first.materials,1);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,before.texture);
const meshes=rig.root.getChildMeshes();assert(meshes.every(m=>!m.isPickable&&!m.checkCollisions&&m.material===meshes[0].material));
let min=new Vector3(Infinity,Infinity,Infinity),max=new Vector3(-Infinity,-Infinity,-Infinity);
for(const m of meshes){
 const positions=m.getVerticesData(VertexBuffer.PositionKind),normals=m.getVerticesData(VertexBuffer.NormalKind),colors=m.getVerticesData(VertexBuffer.ColorKind),matrix=m.computeWorldMatrix(true);
 assert(positions.every(Number.isFinite)&&normals.every(Number.isFinite)&&colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.equal(colors.length,positions.length/3*4);assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));
 for(let i=0;i<positions.length;i+=3){const world=Vector3.TransformCoordinates(Vector3.FromArray(positions,i),matrix);min=Vector3.Minimize(min,world);max=Vector3.Maximize(max,world);}
}
assert(min.y>=-.06&&max.y>2.2&&max.y<HYBRID_PROFESSOR_BUDGET.maxHeight,JSON.stringify({min,max}));
assert(max.x-min.x>.75&&max.z-min.z>.45);
for(let i=0;i<6;i++)rig.update({dt:.07,x:2,z:-1,yaw:.7,moving:true,gesture:"demonstrate",lookYaw:.25});
const gesture=rig.snapshot();assert.notDeepEqual(gesture.pose,first.pose);assert.equal(gesture.routine,"demonstrate");assert.equal(rig.root.position.x,2);
rig.update({dt:.04,gesture:"read"});assert.equal(rig.snapshot().pose.head[0],.12);
rig.setVisible(false);assert(!rig.snapshot().visible);rig.setVisible(true);assert(rig.snapshot().visible);
rig.dispose();rig.dispose();assert.deepEqual(counts(),before);
const reduced=mountHybridProfessorRig(scene,parent,{reducedMotion:true});reduced.update({moving:true,dt:.1});assert(reduced.snapshot().pose.legs.every(p=>p[0]===0));reduced.dispose();assert.deepEqual(counts(),before);
engine.dispose();
console.log("LOTE8_HYBRID_PROTOTYPE_REAL_3D_ARTICULATION_VERTEX_PALETTE_36_FACULTY_UNBOUND_DISPOSAL_PASS",JSON.stringify({triangles:first.triangles,groups:first.groups,materials:first.materials,bounds:{min:min.asArray(),max:max.asArray()}}));
