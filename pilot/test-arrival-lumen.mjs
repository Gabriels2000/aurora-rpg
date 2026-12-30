import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {ARRIVAL_LUMEN_GESTURE,arrivalLumenContext,planArrivalLumenCommit,arrivalLumenObjective} from "./src/arrival-lumen.js";
import {mountArrivalLumenDemo} from "./src/arrival-lumen-demo.js";
const mentor={id:"elowen",x:0,z:-1.5,radius:2.2},ctx={room:"court",questStep:3,spellUnlocked:false,position:{x:0,y:0,z:.15},mentor,blocked:()=>false};
assert(arrivalLumenContext(ctx));const proof={responseObserved:true,points:ARRIVAL_LUMEN_GESTURE.points};
for(const c of [{...ctx,room:"hall"},{...ctx,spellUnlocked:true},{...ctx,questStep:2},{...ctx,position:{x:8,y:0,z:1}},{...ctx,blocked:()=>true}]){
 assert(!planArrivalLumenCommit(c,proof).ok);
}
assert(!planArrivalLumenCommit(ctx,{...proof,responseObserved:false}).ok);
assert(!planArrivalLumenCommit(ctx,{...proof,points:[...proof.points].reverse()}).ok);
assert(!planArrivalLumenCommit(ctx,{...proof,points:[[.22,.72],[.23,.71]]}).ok);
assert.deepEqual(planArrivalLumenCommit(ctx,proof).patch,{spellUnlocked:true,questStep:4});
assert(arrivalLumenObjective([]).title.includes("acompanhada"));assert(arrivalLumenObjective(["lantern1"]).title.includes("individual"));assert(arrivalLumenObjective(["lantern1","lantern2","lantern3"]).title.includes("concluída"));
const e=new NullEngine(),scene=new Scene(e);const demo=mountArrivalLumenDemo(scene,mentor);assert(demo.start(1000));assert(!demo.status().observed);
demo.update(1450);assert.equal(demo.status().casts,0);demo.update(1700);assert.equal(demo.status().casts,1);assert(!demo.status().observed);
demo.update(2100);assert(!demo.status().observed);demo.update(3020);const response=demo.status();
assert(response.observed&&response.level>.98);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);assert(response.effect.active);
assert(Math.hypot(response.wandTip[0]-(mentor.x-.49),response.wandTip[1]-.92,response.wandTip[2]-(mentor.z+.07))>.45,"wand was not attached via grip");
demo.update(4800);assert(demo.status().completed);demo.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();e.dispose();
console.log("ARRIVAL_LUMEN_TEACHER_WAND_PHYSICAL_RESPONSE_GESTURE_GATE_NO_FAKE_UNLOCK_DISPOSAL_PASS");
