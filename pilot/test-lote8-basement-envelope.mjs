import assert from "node:assert/strict";
import {NullEngine,Scene,ArcRotateCamera,Vector3,Ray} from "@babylonjs/core";
import {trailFixture} from "./trail-fixture.mjs";
import {academicPlan,academicBlocked,academicLocation,makeAcademicSector} from "./src/academic-sectors.js";
import {trailActors,trailAtlas,TRAIL_STEPS} from "./src/lote8-year1-mission-trail.js";
const f=trailFixture(),p=academicPlan(f.position.room,f.state);
const oldActors=trailActors(p,academicBlocked,academicLocation),oldPath=trailAtlas({version:1,visits:[...TRAIL_STEPS],safePoint:"trail-landing"},p,academicBlocked,academicLocation).path;
const engine=new NullEngine(),scene=new Scene(engine),camera=new ArcRotateCamera("basement-test",Math.PI/2,.8,4,new Vector3(0,1.4,2),scene);
scene.activeCamera=camera;
const before=scene.onBeforeRenderObservable.observers.length,sector=makeAcademicSector(scene,p.id,f.state);
const meshes=sector.root.getChildMeshes().filter(m=>m.name.includes("abóbadas e paredes completas")||m.name.includes("nervuras e lanternas fixas"));
assert.equal(meshes.length,2);assert.equal(scene.textures.length,4);assert.equal(scene.lights.length,0);
assert(meshes.every(m=>!m.isPickable&&!m.checkCollisions));assert.equal(scene.onBeforeRenderObservable.observers.length,before+1);
const state=()=>sector.basementEnvelopeStatus();
function position(x,y,z,tx,ty,tz,mode=0){camera.mode=mode;camera.target.set(tx,ty,tz);camera.setPosition(new Vector3(x,y,z));sector.updateView();}
// Real perspective camera inside the corridor and both permitted rooms.
for(const [x,z,tx,tz] of [[0,3.2,0,0],[0,-9,0,-13],[12.15,-6.25,11,-8.6],[-12.15,-8.6,-11,-7]]){
 position(x,2.45,z,tx,1.4,tz);assert(state().active);assert(meshes.every(m=>m.isEnabled()));
}
position(0,2.45,3,0,1.4,0);const hits=(origin,dir)=>meshes.map(m=>new Ray(new Vector3(...origin),new Vector3(...dir),30).intersectsMesh(m)).filter(x=>x.hit).sort((a,b)=>a.distance-b.distance);
for(const z of [3,-5,-17,-30,-40]){
 const up=hits([0,2,z],[0,1,0]);assert(up.length&&up[0].distance>3&&up[0].distance<4,"vault opening at "+z);
}
for(const [x,z,dx] of [[0,-12,1],[0,-26,-1],[0,-20.8,1],[0,-35,-1]]){
 const side=hits([x,3.40,z],[dx,0,0]);assert(side.length&&side[0].distance<4.1,"incomplete wall or header at "+z);
}
for(const side of [-1,1]){
 const vestibule=hits([0,2.0,4.7],[side,0,0]);assert(vestibule.length&&vestibule[0].distance>=p.walkable[0].maxX-.05&&vestibule[0].distance<5,"vestibule border unclosed");
 const corner=hits([side*4.35,2.0,4.7],[0,0,1]);assert(corner.length&&corner[0].distance<4,"rear vestibule gap");
 // Continue precisely to the first room's wall: the corridor has a real
 // narrow edge behind its original low pilaster, never a floating strip.
 for(const z of [-1.8,-.5,.8,1.2]){
  const crack=hits([side*4.28,.25,z],[side,0,0]);assert(crack.length&&crack[0].distance<.6,"lateral seam at "+z);
 }
}
for(const r of p.rooms){
 const up=hits([r.x,2,r.z],[0,1,0]);assert(up.length&&up[0].distance>2.0&&up[0].distance<2.8, "roof gap "+r.id);
}
assert.equal(state().lockedCovered,4);assert.equal(state().coveredRooms,6);
assert.deepEqual(trailActors(p,academicBlocked,academicLocation),oldActors);
assert.deepEqual(trailAtlas({version:1,visits:[...TRAIL_STEPS],safePoint:"trail-landing"},p,academicBlocked,academicLocation).path,oldPath);
for(const r of p.rooms.filter(r=>r.locked)){assert(academicBlocked(p.id,p.doors.find(d=>d.roomId===r.id).x,p.doors.find(d=>d.roomId===r.id).z,p));}
position(0,12,15,0,1.4,0,1);assert(!state().active&&meshes.every(m=>!m.isEnabled()),"ortho keeps established cutaway");
position(0,4.1,3,0,1.4,0);assert(state().active,"ordinary downward tilt should retain corridor interior");
position(12.15,4.1,-6.25,11,1.4,-8.6);assert(state().active,"ordinary downward tilt should retain room interior");
position(0,6.2,3,0,1.4,0);assert(!state().active,"transitional camera cannot be roof-obstructed");
position(12.15,2.2,-20,0,1.4,-21);assert(!state().active,"camera cannot expose protected room interior");
position(0,2.4,3,0,1.4,0);assert(state().active);
const stats=sector.stats;assert(stats.batches<=11&&stats.triangles<25000);assert.equal(stats.surfaceTextures,4);
const proof=state();assert(sector.dispose().disposed);await new Promise(r=>setTimeout(r,0));assert.equal(scene.onBeforeRenderObservable.observers.length,before);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);scene.dispose();engine.dispose();
console.log("L8_BASEMENT_PREMIUM_ENVELOPE_RAY_CEILING_WALLS_CUTAWAY_GATES_TRAIL_BUDGET_DISPOSAL_PASS",JSON.stringify({proof,stats:{triangles:stats.triangles,batches:stats.batches},trailPath:oldPath.length}));
