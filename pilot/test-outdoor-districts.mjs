import {courtCollection} from "./src/court-collections.js";
import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3} from "@babylonjs/core";
import {ARTES_ID,FUNDADORES_ID,outdoorDistricts,districtAuthorized,districtBlocked,makeOutdoorDistrict,districtGates} from "./src/outdoor-districts.js";
import {cloisterPlan,cloisterBlocked,cloisterActors} from "./src/cloister-court.js";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {validatePortableJourney} from "./src/journey.js";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {SectorManager} from "./src/sector-manager.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
function grant(progress,sectorId,actorId){const g=grantAcademicAccess(progress,{...base,prepared:true},{sectorId,actorId});assert(g.changed);return g.progress;}
const orient=grant(emptyAcademicAccess(),"academic-floor-2","academic-info-orientacao_academica");
const magic=grant(orient,"academic-floor-4","academic-info-sala_de_magia_i");
const lib=grant(orient,"academic-floor-6","academic-info-biblioteca_central");
const full=grant(magic,"academic-floor-6","academic-info-biblioteca_central");
const story=p=>({...base,academicAccess:p,temporusBonded:true});
for(const id of [ARTES_ID,FUNDADORES_ID]){
 assert(!districtAuthorized(id,base,wallet));assert(!districtAuthorized(id,story(orient),wallet));
 assert(!districtAuthorized(id,{...story(full),registration:4},wallet));
 assert(!districtAuthorized(id,story({...full,permanent:[]}),wallet));
 assert(districtAuthorized(id,story(full),wallet));
}
assert(districtAuthorized(ARTES_ID,story(magic),wallet));assert(!districtAuthorized(FUNDADORES_ID,story(magic),wallet));
assert(districtAuthorized(FUNDADORES_ID,story(lib),wallet));assert(!districtAuthorized(ARTES_ID,story(lib),wallet));
const e=new NullEngine(),scene=new Scene(e),manager=new SectorManager(),results=[];
for(const def of outdoorDistricts){
 const {id,plan,spawn,ret,gate,returnSpawn}=def;
 assert(cloisterActors.some(a=>a.id===gate.id));assert(!cloisterBlocked(gate.x,gate.z));assert(!cloisterBlocked(returnSpawn.x,returnSpawn.z));
 assert(!districtBlocked(id,spawn.x,spawn.z));assert(!districtBlocked(id,ret.x,ret.z));
 const q=[spawn],seen=new Set(),key=p=>Math.round(p.x*4)+":"+Math.round(p.z*4);seen.add(key(spawn));
 for(let i=0;i<q.length;i++)for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){
  const p={x:q[i].x+dx,z:q[i].z+dz};if(!districtBlocked(id,p.x,p.z)&&!seen.has(key(p))){seen.add(key(p));q.push(p);}
 }
 assert(q.length*.0625>700);
 const additions=def.props.flatMap(courtCollection);
 assert.equal(additions.length,id==="court-artes"?35:44);
 assert(def.actors.some(a=>a.id===(id==="court-artes"?"artes-pigments":"founders-votives")&&a.message));
 for(const p of def.props)for(const o of courtCollection(p))assert(Math.abs(o.x-p.x)<p.w/2&&Math.abs(o.z-p.z)<p.d/2);
 for(const a of def.actors){assert(!districtBlocked(id,a.x,a.z),a.id);assert(q.some(p=>Math.hypot(a.x-p.x,a.z-p.z)<.33),a.id);}
 for(const r of plan.obstacles)assert(districtBlocked(id,(r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2),r.id);
 for(const route of def.routes){for(let i=0;i<route.waypoints.length;i++){const a=route.waypoints[i],b=route.waypoints[(i+1)%route.waypoints.length];for(let j=0;j<=20;j++)assert(!districtBlocked(id,a[0]+(b[0]-a[0])*j/20,a[1]+(b[1]-a[1])*j/20),route.id);}if(route.idle)assert(!districtBlocked(id,route.idle.x,route.idle.z));}
 const backup=(s,x=spawn.x,z=spawn.z)=>({format:"Aurora.1",records:[{version:1,room:id,x,z},s,wallet,null,null]});
 assert.deepEqual(validatePortableJourney(backup(story(full))),backup(story(full)));
 assert.throws(()=>validatePortableJourney(backup(story(orient))),/incompatível/);
 assert.throws(()=>validatePortableJourney(backup(story({...full,permanent:[]}))),/incompatível/);
 assert.throws(()=>validatePortableJourney(backup(story(full),50,0)),/incompatível/);
 const prop=def.props.find(p=>p.solid!==false);
 assert.throws(()=>validatePortableJourney(backup(story(full),prop.x,prop.z)),/incompatível/);
 const sector=manager.load(id,()=>makeOutdoorDistrict(scene,id));assert(sector.stats.triangles<=9000&&sector.stats.batches===7);
 assert(sector.root.getChildMeshes().every(m=>m.isWorldMatrixFrozen&&!m.checkCollisions&&!m.isPickable));
 const west=sector.occluders.find(r=>r.id==="west");sector.updateView(new Vector3(plan.bounds.minX+1,0,0),new Vector3(plan.bounds.minX-6,2,0));assert(!west.m.isVisible);
 const south=sector.occluders.find(r=>r.id==="south");sector.updateView(new Vector3(0,0,def.spawn.z),new Vector3(0,8,def.plan.bounds.maxZ+8));assert(!south.m.isVisible,"return gate must hide when obstructing the avatar");
 sector.updateView(new Vector3(0,0,0),new Vector3(0,10,5));assert(sector.occluders.every(r=>r.m.isVisible));
 results.push({id,...sector.stats,walkableSquareM:q.length*.0625,bounds:plan.bounds});
 manager.unload();assert.equal(scene.meshes.length,0);
}
const courtyard={bounds:{minX:-18,maxX:18,minZ:-15,maxZ:58.4},walkable:[{minX:-12,maxX:12,minZ:-12,maxZ:58.1}],anchors:{portal:{x:0,z:-10.8}}};
function atlas(st){return buildCastleMasterplan({courtyard,academicState:academicStateFromSave(st,wallet),canEnterHall:true,canEnterGarden:true,canEnterCloister:true,canEnterDistrict:id=>districtAuthorized(id,st,wallet),canEnterResidence:()=>false,privateWingFor:()=>null,currentSector:"cloister"});}
for(const d of outdoorDistricts){const locked=atlas(story(orient)),open=atlas(story(full));assert.equal(locked.sectors.find(s=>s.id===d.id).status,"locked");assert.equal(open.sectors.find(s=>s.id===d.id).status,"accessible");assert(open.edges.some(x=>x.from==="cloister"&&x.to===d.id&&x.allowed));assert(open.edges.some(x=>x.from===d.id&&x.to==="cloister"&&x.allowed));assert(!open.edges.some(x=>x.from==="court"&&x.to===d.id));assert.equal(open.counts.levels,8);assert.equal(open.counts.academicRooms,52);}
scene.dispose();e.dispose();console.log("OUTDOOR_DISTRICTS_PERMISSIONS_DISTINCT_CONNECTIVITY_COLLISION_ATLAS_SAVE_DISPOSAL_PASS",JSON.stringify(results));
