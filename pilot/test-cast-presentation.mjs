import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3,TransformNode} from "@babylonjs/core";
import {createCastPresentation} from "./src/cast-presentation.js";
import {SUPERVISED_RESPONSE_DELAY_MS} from "./src/practice-visual-effects.js";
import {mountPracticeStations} from "./src/practice-stations.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
const engine=new NullEngine(),scene=new Scene(engine),hand=new Vector3(0,1.5,0);
for(const reducedMotion of [false,true]){
 const fx=createCastPresentation(scene,{reducedMotion});
 assert.equal(scene.lights.length,0);assert.equal(fx.status().active,false);
 fx.play(100,{spell:"lumen",target:{x:2,y:.1,z:4}});assert(fx.update(400,hand));
 assert.deepEqual(fx.status().activeMeshes,["lumen-core","lumen-orbit","lumen-target-ripple","cast-beam"]);
 fx.play(500,{spell:"clarus",target:{x:2,y:.1,z:4}});assert(fx.update(800,hand));
 assert.deepEqual(fx.status().activeMeshes,["clarus-prism","clarus-aperture","clarus-target-aperture","cast-beam"]);
 assert.deepEqual(fx.status().target,{x:2,y:.1,z:4});
 const variants=[["ventus",["lumen-orbit","lumen-target-ripple","cast-beam"]],["motus",["clarus-prism","clarus-target-aperture","cast-beam"]],["aqua",["lumen-core","lumen-target-ripple","cast-beam"]]];
 for(const [spell,meshes] of variants){fx.play(900,{spell,target:{x:2,y:1.9,z:4}});assert(fx.update(1200,hand));assert.equal(fx.status().variant,spell);assert.deepEqual(fx.status().activeMeshes,meshes);assert.equal(scene.lights.length,0);}
 fx.play(500,{spell:"clarus",target:{x:2,y:.1,z:4}});
 assert(!fx.update(2500,hand));assert.deepEqual(fx.status().activeMeshes,[]);
 fx.play(2600,{spell:"lumen"});assert(fx.update(2800,hand));assert.equal(fx.status().target,null);assert.equal(fx.status().activeMeshes.length,2);
 fx.stop();assert(!fx.status().active);fx.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
const state={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],permissions:["academic-floor-4"]};
const plan=academicPlan("academic-floor-4",state);
for(const reducedMotion of [false,true]){
 const parent=new TransformNode("practice-test",scene),station=mountPracticeStations(scene,parent,plan,{reducedMotion});
 assert.equal(station.actors.length,4);assert(station.actors.every(a=>!academicBlocked(plan.id,a.x,a.z,plan)));
 for(const s of PRACTICE_STATIONS)assert(academicBlocked(plan.id,s.x,s.z,plan),"Station must reuse an existing solid stand");
 const before=station.snapshot();
 for(const s of PRACTICE_STATIONS){station.cast(s.spell,0);station.update(SUPERVISED_RESPONSE_DELAY_MS-1);if(!reducedMotion)assert(!station.snapshot().find(r=>r.id===s.id).done);station.update(SUPERVISED_RESPONSE_DELAY_MS+1100);}
 const after=station.snapshot();
 assert(after.every(s=>s.done&&s.casts===1));assert(after[0].rotation>before[0].rotation);assert(after[1].x>before[1].x);assert(after[2].scale>before[2].scale&&after[2].waterLevel>before[2].waterLevel);assert(after[3].indicatorLevel>before[3].indicatorLevel);
 assert.equal(scene.lights.length,0);station.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
engine.dispose();console.log("SUPERVISED_STATION_MESH_MOTION_COLLISION_NO_LIGHTS_DISPOSAL_PASS");console.log("DISTINCT_LUMEN_CLARUS_TARGET_GEOMETRY_NO_LIGHTS_REDUCED_MOTION_CLEANUP_PASS");
