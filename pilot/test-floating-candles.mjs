import assert from "node:assert/strict";
import {candleGrid,CANDLE_SPACING,composeAtriumCandles,atriumCandleZone} from "./src/floating-candles.js";
import {plan,blocked} from "./src/reception.js";
import {offices} from "./src/administrative-wings.js";
import {seatActors,publicSeatTarget,GENERIC_SEAT_COUNT} from "./src/public-seats.js";
const pts=candleGrid([{minX:0,maxX:10,minZ:0,maxZ:10}],()=>false);
assert(pts.length>=12,"grade 2m");
for(const p of pts)assert(p.x>=0&&p.x<=10&&p.z>=0&&p.z<=10);
assert.equal(candleGrid([{minX:0,maxX:10,minZ:0,maxZ:10}],()=>true).length,0);
const hall=candleGrid(plan.walkable,()=>false);
assert(hall.length>300,"velas no térreo: "+hall.length);
assert.equal(CANDLE_SPACING,2);
// Expansão: diretoria/secretaria triplicadas em largura útil
for(const o of offices)assert(o.floor.maxX-o.floor.minX>25,"floor expandido");
assert(GENERIC_SEAT_COUNT>=40,"assentos genéricos: "+GENERIC_SEAT_COUNT);
const hallSeats=seatActors("hall",plan);
assert(hallSeats.length>=20);
assert.equal(publicSeatTarget("hall",hallSeats[0].id).kind,"sit");
assert(seatActors("garden").length>=10&&seatActors("court").length>=4);
console.log("FLOATING_CANDLES_SEATS_EXPANSION_PASS",{hallCandles:hall.length,seats:GENERIC_SEAT_COUNT});
// The entire 2m grid remains present, with the original detailed geometry
// in the player's neighborhood, simplified silhouettes only at distance.
const {NullEngine,Scene}=await import("@babylonjs/core");
const {createFloatingCandles}=await import("./src/floating-candles.js");
const engine=new NullEngine(),scene=new Scene(engine),candles=createFloatingCandles(scene);
candles.set("hall",plan,{player:{x:11,z:-47}});
const first=candles.snapshot();
const hallComposed=composeAtriumCandles(hall);
assert.equal(first.count,hallComposed.length);
assert.equal(first.lodCounts.reduce((a,b)=>a+b,0),first.count);
assert(first.lodCounts.every(n=>n>0));
assert.equal(first.lights,0);assert.equal(first.meshes,4);
assert(first.triangles < hall.length*3404*.15,`too many triangles: ${first.triangles}`);
assert.equal(scene.meshes.filter(m=>m.name.startsWith("Velas flutuantes")).length,4);
const high=scene.meshes.filter(m=>m.name.includes("cera")||m.name.includes("chama e latão"));
assert.deepEqual(high.map(m=>m.getTotalIndices()/3),[426,2978]);
const matrices=high.map(m=>m.thinInstanceGetWorldMatrices().length);
candles.update({x:11,z:-47},performance.now()+200);
assert.deepEqual(candles.snapshot().lodCounts,first.lodCounts);
assert.deepEqual(high.map(m=>m.thinInstanceGetWorldMatrices().length),matrices);
candles.update({x:20,z:-20},performance.now()+400);
assert.equal(candles.snapshot().lodCounts.reduce((a,b)=>a+b,0),hallComposed.length);
candles.set("empty",{walkable:[]});assert.equal(candles.snapshot().count,0);
assert(scene.meshes.every(m=>!m.isEnabled()));
candles.dispose();assert(!scene.meshes.length);engine.dispose();
console.log("CANDLE_LOD_HALL_COMPOSED_CLOSE_ART_IDENTICAL_PASS",{original:hall.length*3404,optimized:first.triangles,points:first.count});
// Only ordinary teaching rooms change composition; banquet and public paths
// retain their original distribution and certified detailed meshes.
const {composeAcademicCandles}=await import("./src/floating-candles.js");
const academicRooms=[{kind:"classroom",minX:0,maxX:16,minZ:0,maxZ:14},{kind:"banquet",minX:18,maxX:34,minZ:0,maxZ:14}];
const roomPlan={rooms:academicRooms,walkable:academicRooms};
const full=candleGrid(roomPlan.walkable,()=>false);
const arranged=composeAcademicCandles(full,academicRooms);
const nearly=(p,r)=>p.x>=r.minX&&p.x<=r.maxX&&p.z>=r.minZ&&p.z<=r.maxZ;
const teaching=arranged.filter(p=>nearly(p,academicRooms[0]));
const banquet=arranged.filter(p=>nearly(p,academicRooms[1]));
assert(teaching.length>12&&teaching.length<full.filter(p=>nearly(p,academicRooms[0])).length);
assert(teaching.every(p=>p.scale===.44&&p.heightOffset>=.48&&p.heightOffset<=.8&&Math.min(p.x,16-p.x,p.z,14-p.z)<=3.2));
assert.deepEqual(banquet,full.filter(p=>nearly(p,academicRooms[1])));
const engine2=new NullEngine(),scene2=new Scene(engine2),actual=createFloatingCandles(scene2);
actual.set("academic-floor-4",roomPlan,{player:{x:8,z:7}});
assert.equal(actual.snapshot().count,arranged.length);
assert.equal(actual.snapshot().lights,0);assert.equal(actual.snapshot().collision,false);
actual.dispose();engine2.dispose();
console.log("ACADEMIC_CANDLE_PERIMETER_CLEAR_SIGHTLINE_BANQUET_UNCHANGED_PASS",{before:full.length,after:arranged.length,teaching:teaching.length,banquet:banquet.length});

// The real hall collision plan retains every outside-zone candle unchanged.
// No central carpet, stair flight, landing or upper gallery obstruction.
const rawHall=candleGrid(plan.walkable,blocked),arrangedHall=composeAtriumCandles(rawHall),oldCentral=rawHall.filter(atriumCandleZone),newCentral=arrangedHall.filter(atriumCandleZone);
assert.equal(newCentral.length,8);assert(newCentral.length<oldCentral.length*.1);
assert.deepEqual(arrangedHall.filter(p=>!atriumCandleZone(p)),rawHall.filter(p=>!atriumCandleZone(p)));
for(const z of [-34,-38,-42,-46]){assert.deepEqual(newCentral.filter(p=>p.z===z).map(p=>p.x).sort((a,b)=>a-b),[-11,11]);}
assert(newCentral.every(p=>!blocked(p.x,p.z)&&p.scale===.48&&p.heightOffset===1.05&&p.z>-49.15&&Math.abs(p.x)>10.25));
const e3=new NullEngine(),s3=new Scene(e3),controller=createFloatingCandles(s3);
controller.set("hall",plan,{blocked,player:{x:11,z:-47}});const measured=controller.snapshot();assert.equal(measured.count,arrangedHall.length);
assert(measured.lights===0&&!measured.collision&&measured.meshes===4);
controller.dispose();assert(!s3.meshes.length);e3.dispose();
console.log("ATRIUM_CANDLES_REAL_PLAN_SPARSE_SYMMETRIC_CLEAR_STAIR_AND_AXIS_OUTSIDE_UNCHANGED_PASS",{hallBefore:rawHall.length,hallAfter:arrangedHall.length,centralBefore:oldCentral.length,centralAfter:newCentral.length,triangles:measured.triangles});

const {composeProtectedDistrictCandles}=await import("./src/floating-candles.js");
const samples=candleGrid([{minX:-10,maxX:10,minZ:-20,maxZ:0}]);
const lifted=composeProtectedDistrictCandles(samples);
assert.equal(lifted.length,samples.length);
assert.deepEqual(lifted.map(p=>[p.x,p.z]),samples.map(p=>[p.x,p.z]));
assert(lifted.every(p=>p.scale===.31&&p.heightOffset>=1.53&&p.heightOffset<=1.77));
console.log("PROTECTED_DISTRICT_CANDLES_EXACT_2M_GRID_SMALLER_RAISED_FLOWER_VIEW_PASS",lifted.length);
