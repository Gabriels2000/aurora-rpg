import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3} from "@babylonjs/core";
import {CLOISTER_ID,cloisterGate,cloisterReturn,cloisterSpawn,cloisterCourtSpawn,cloisterPlan,cloisterActors,cloisterBlocked,makeCloisterCourt,cloisterAuthorized,cloisterPopulationRoutes} from "./src/cloister-court.js";
import {arrivalExtensionBlocked} from "./src/arrival-court-plan.js";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {validatePortableJourney} from "./src/journey.js";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {SectorManager} from "./src/sector-manager.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const result=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(result.changed);
const authorized={...base,academicAccess:result.progress,temporusBonded:true};
assert(!cloisterAuthorized(base,wallet));assert(!cloisterAuthorized({...base,actionDay:30},wallet));
assert(!cloisterAuthorized({...authorized,registration:4},wallet));assert(!cloisterAuthorized({...authorized,academicAccess:{...result.progress,permanent:[]}},wallet));
assert(cloisterAuthorized(authorized,wallet));
assert(!arrivalExtensionBlocked(cloisterGate.x,cloisterGate.z));assert(!arrivalExtensionBlocked(cloisterCourtSpawn.x,cloisterCourtSpawn.z));
assert(!cloisterBlocked(cloisterSpawn.x,cloisterSpawn.z));assert(!cloisterBlocked(cloisterReturn.x,cloisterReturn.z));
const q=[cloisterSpawn],seen=new Set(),key=p=>Math.round(p.x*4)+":"+Math.round(p.z*4);seen.add(key(cloisterSpawn));
for(let i=0;i<q.length;i++)for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){
 const p={x:q[i].x+dx,z:q[i].z+dz};if(!cloisterBlocked(p.x,p.z)&&!seen.has(key(p))){q.push(p);seen.add(key(p));}
}
assert(q.length*.0625>700);
for(const actor of cloisterActors)assert(q.some(p=>Math.hypot(p.x-actor.x,p.z-actor.z)<.32),actor.id);
for(const r of cloisterPlan.obstacles)assert(cloisterBlocked((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2),r.id);
for(const r of cloisterPopulationRoutes){for(let i=0;i<r.waypoints.length;i++){const a=r.waypoints[i],b=r.waypoints[(i+1)%r.waypoints.length];for(let j=0;j<=20;j++)assert(!cloisterBlocked(a[0]+(b[0]-a[0])*j/20,a[1]+(b[1]-a[1])*j/20),r.id);}if(r.idle)assert(!cloisterBlocked(r.idle.x,r.idle.z));}
const backup=(story,x=0,z=12.5)=>({format:"Aurora.1",records:[{version:1,room:CLOISTER_ID,x,z},story,wallet,{version:1,hp:100,maxHp:100},null]});
assert.deepEqual(validatePortableJourney(backup(authorized)),backup(authorized));assert.throws(()=>validatePortableJourney(backup(base)),/incompatível/);assert.throws(()=>validatePortableJourney(backup(authorized,0,0)),/incompatível/);assert.throws(()=>validatePortableJourney(backup(authorized,19,0)),/incompatível/);
const engine=new NullEngine(),scene=new Scene(engine),mgr=new SectorManager(),sector=mgr.load(CLOISTER_ID,()=>makeCloisterCourt(scene));
assert(sector.stats.triangles<14000&&sector.stats.batches===7);assert.equal(sector.roofs.length,4);assert(sector.root.getChildMeshes().every(m=>m.isWorldMatrixFrozen&&!m.checkCollisions&&!m.isPickable));
const before=sector.roofs.find(r=>r.id==="west");sector.updateView(new Vector3(-15,0,0),new Vector3(-20,10,0));assert(!before.m.isVisible);
sector.updateView(new Vector3(0,0,0),new Vector3(0,10,5));assert(sector.roofs.every(r=>r.m.isVisible));
assert.equal(mgr.getStatus().activeSectorId,CLOISTER_ID);
const stats=sector.stats;mgr.unload();assert.equal(scene.meshes.length,0);assert.equal(mgr.getStatus().activeSectorId,null);scene.dispose();engine.dispose();
console.log("CLOISTER_ORIENTATION_AUTHORIZATION_COLLISION_CONNECTED_ATLAS_SAVE_LOD_DISPOSAL_PASS",JSON.stringify({...stats,walkableSquareM:q.length*.0625,bounds:cloisterPlan.bounds}));
