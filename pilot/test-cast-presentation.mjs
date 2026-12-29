import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3} from "@babylonjs/core";
import {createCastPresentation} from "./src/cast-presentation.js";
const engine=new NullEngine(),scene=new Scene(engine),hand=new Vector3(0,1.5,0);
for(const reducedMotion of [false,true]){
 const fx=createCastPresentation(scene,{reducedMotion});
 assert.equal(scene.lights.length,0);assert.equal(fx.status().active,false);
 fx.play(100,{spell:"lumen",target:{x:2,y:.1,z:4}});assert(fx.update(400,hand));
 assert.deepEqual(fx.status().activeMeshes,["lumen-core","lumen-orbit","lumen-target-ripple","cast-beam"]);
 fx.play(500,{spell:"clarus",target:{x:2,y:.1,z:4}});assert(fx.update(800,hand));
 assert.deepEqual(fx.status().activeMeshes,["clarus-prism","clarus-aperture","clarus-target-aperture","cast-beam"]);
 assert.deepEqual(fx.status().target,{x:2,y:.1,z:4});
 assert(!fx.update(2500,hand));assert.deepEqual(fx.status().activeMeshes,[]);
 fx.play(2600,{spell:"lumen"});assert(fx.update(2800,hand));assert.equal(fx.status().target,null);assert.equal(fx.status().activeMeshes.length,2);
 fx.stop();assert(!fx.status().active);fx.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
engine.dispose();console.log("DISTINCT_LUMEN_CLARUS_TARGET_GEOMETRY_NO_LIGHTS_REDUCED_MOTION_CLEANUP_PASS");
