import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,VertexData} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {facultyArc,facultyArcParts,facultySeatAssignments,staffMealDuty,FACULTY_SEAT_COUNT,facultyMealActive,applyFacultyFixedVisibility} from "./src/lote8-faculty-banquet.js";
import {createFacultyRoster,academicPopulationRoutes,mountSchoolPopulation} from "./src/school-population.js";
import {SERVICE_STAFF,serviceRoutesFor,serviceAssignments} from "./src/service-staff.js";
const state={questStep:6,registration:5,selectedHouse:"Aurora",prepared:true,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],permissions:["academic-floor-2"],year:1};
const p=academicPlan("academic-floor-2",state),blocked=(x,z)=>academicBlocked(p.id,x,z,p),f=p.props.find(x=>x.facultyCrescent),r=p.rooms.find(x=>x.kind==="banquet");assert(f);
const arc=facultyArc(f),seats=facultySeatAssignments(f,createFacultyRoster(),SERVICE_STAFF);
assert.equal(FACULTY_SEAT_COUNT,71);assert.equal(arc.seats.length,71);assert.equal(seats.filter(a=>a.category==="current").length,40);assert.equal(seats.filter(a=>a.category==="future-mestres").length,11);assert.equal(seats.filter(a=>a.category==="future-especialistas").length,20);
assert.equal(new Set(seats.filter(a=>a.person).map(a=>a.person.id)).size,40);
const honor=seats.filter(s=>s.seat.honor);assert.equal(honor.length,5);const director=honor.find(s=>s.person.id==="director");assert(Math.abs(director.seat.x)<1e-9);assert(Math.abs(director.seat.yaw)<1e-9);assert.equal(director.seat.side,-1);assert.equal(honor.find(s=>s.person.id==="veyr").seat.index,director.seat.index+1);
for(const {seat} of seats){assert(blocked(seat.x,seat.z));assert.equal(academicLocation(p.id,seat.x,seat.z,p).id,r.id);assert(seats.every(a=>a.seat.id===seat.id||Math.hypot(a.seat.x-seat.x,a.seat.z-seat.z)>.65));}
assert(!blocked(0,-74.7));assert(!blocked(0,-81.6));assert(!blocked(-19,-77));assert(!blocked(19,-77));assert(facultyArcParts(f).filter(a=>a.shape==="mesh").length===72);for(const part of facultyArcParts(f).filter(a=>a.shape==="mesh")){const normals=[];VertexData.ComputeNormals(part.positions,part.indices,normals);assert(normals[1]>.99,"table or seat top winding");}
const lunch={block:5,arrival:false,registered:true},dinner={...lunch,block:10};
assert.equal(seats.filter(a=>a.person&&staffMealDuty(a.person,lunch)).length,37);assert.equal(seats.filter(a=>a.person&&staffMealDuty(a.person,dinner)).length,37);
const sr=serviceRoutesFor({sector:p.id,plan:p,blocked,authorized:true});assert.equal(serviceAssignments(sr,lunch).length,1);assert.equal(serviceAssignments(sr,dinner).length,1);
const e=new NullEngine(),s=new Scene(e),root=new TransformNode("faculty test",s);let clock={actionDay:2,actionBlockIndex:5,registered:true};
const pop=mountSchoolPopulation(s,root,{blocked,routes:academicPopulationRoutes(p,blocked),serviceRoutes:sr,facultyFixture:f,includeGhost:false,includeFloatingTome:false,getClock:()=>clock});
pop.update({x:0,z:-74.7,y:0},1);const snap=pop.snapshot();
assert.equal(snap.facultySeats.length,71);assert.equal(snap.facultySeats.filter(a=>a.scheduled).length,37);assert.equal(snap.active.length,8);assert(snap.active.some(a=>a.id==="director"&&a.seated));assert(snap.active.some(a=>a.id==="veyr"&&a.seated));assert.equal(new Set(snap.active.map(a=>a.id)).size,snap.active.length);assert(snap.facultyLOD.count>0&&snap.facultyLOD.batches===1);assert(snap.facultyLOD.ids.every(id=>!snap.active.some(a=>a.id===id)));assert(snap.active.filter(a=>a.seated).every(a=>!pop.socialActors().some(x=>x.personId===a.id)));
clock={actionDay:2,actionBlockIndex:10,registered:true};pop.update({x:0,z:-74.7,y:0},2);assert.equal(pop.snapshot().facultySeats.filter(a=>a.scheduled).length,37);
clock={actionDay:2,actionBlockIndex:4,registered:true};pop.update({x:0,z:-74.7,y:0},3);assert.equal(pop.snapshot().facultySeats.filter(a=>a.scheduled).length,0);assert.equal(pop.snapshot().facultyLOD.count,0);
clock={actionDay:1,actionBlockIndex:5,registered:false};pop.update({x:0,z:-74.7,y:0},4);assert.equal(pop.snapshot().facultySeats.filter(a=>a.scheduled).length,0);
assert.equal(s.lights.length,0);pop.dispose();assert.equal(s.meshes.length,0);assert.equal(s.materials.length,0);e.dispose();
console.log("FACULTY_CRESCENT_71_PHYSICAL_40_CURRENT_11_MASTERS_20_SPECIALISTS_LUNCH_DINNER_POOL_LOD_PASS",JSON.stringify({seats:seats.length,scheduled:snap.facultySeats.filter(a=>a.scheduled).length,active:snap.active.length,lod:snap.facultyLOD,staticSeatMeshParts:facultyArcParts(f).length}));

assert(!facultyMealActive({registered:false,actionDay:2,actionBlockIndex:5}));assert(!facultyMealActive({registered:true,actionDay:1,actionBlockIndex:5}));assert(facultyMealActive({registered:true,actionDay:2,actionBlockIndex:5}));assert(facultyMealActive({registered:true,actionDay:2,actionBlockIndex:10}));assert(!facultyMealActive({registered:true,actionDay:2,actionBlockIndex:6}));
const vertices=new Float32Array([1,2,3,4,5,6,7,8,9]),copy=vertices.slice();applyFacultyFixedVisibility(vertices,[{first:1,count:1}],[new Float32Array([5])],true);assert.deepEqual([...vertices],[1,2,3,4,-995,6,7,8,9]);applyFacultyFixedVisibility(vertices,[{first:1,count:1}],[new Float32Array([5])],false);assert.deepEqual(vertices,copy);
