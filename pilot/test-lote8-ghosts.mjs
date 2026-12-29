import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {GHOST_CATALOG,GHOST_IDENTITIES,ghostSectorManifestations,ghostPermission,observeGhost,validGhostObservations,ghostObservationsCoherent,ghostObservationView} from "./src/lote8-ghost-canon.js";
import {mountGhostSector} from "./src/lote8-ghost-runtime.js";
import {buildOdranPortraitAtlas} from "./src/lote8-ghost-portrait.js";
import {blocked as hallBlocked,hallLocation} from "./src/reception.js";
import {gardenBlocked} from "./src/greenhouse-garden.js";
import {residenceBlocked} from "./src/house-residence.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {verifyLifeRoutes} from "./src/castle-life.js";
const facts={registered:true,selectedHouse:"Raizalta",accessEvents:["orientation-first-year","coordination-service-routes"]};
const state={questStep:6,registration:5,selectedHouse:"Raizalta",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true,permissions:["academic-floor-6","academic-clock-tower"]};
assert.equal(GHOST_IDENTITIES.length,6);assert.equal(GHOST_CATALOG.filter(g=>g.planned).length,1);
assert.equal(GHOST_CATALOG.filter(g=>g.identity==="G05").length,2);assert(!ghostPermission("G05",facts));
const atlas=buildOdranPortraitAtlas();assert.equal(atlas.byteLength,1024*256*4);assert(atlas.some((x,i)=>i%4===0&&x!==atlas[i+256*4]));
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test sector",scene);
let observed;const stats=[];
const sectors=[
 ["hall",hallBlocked,null,[-19,-39.5],"ghost_brumafria"],
 ["residence-raizalta",(x,z)=>residenceBlocked("raizalta",x,z),null,[-.1,4],"ghost_raizalta"],
 ["academic-floor-6",(x,z)=>academicBlocked("academic-floor-6",x,z,state),academicPlan("academic-floor-6",state),[-1,-36],"ghost_archive"],
 ["garden",gardenBlocked,null,[0,-34.6],"G06"],
 ["academic-clock-tower",(x,z)=>academicBlocked("academic-clock-tower",x,z,state),academicPlan("academic-clock-tower",state),[-10.85,-6.05],"Q24"]
];
for(const [sector,blocked,plan,point,id] of sectors){
 const manifests=ghostSectorManifestations(sector,facts,plan);assert.equal(manifests.length,1,sector);const g=manifests[0];assert.equal(g.id,id);
 if(g.waypoints){assert(verifyLifeRoutes(blocked,[g]),id);if(id==="ghost_brumafria")assert(g.waypoints.every(p=>hallLocation(...p).id==="west"));if(id==="ghost_archive")assert(g.waypoints.every(p=>academicLocation(sector,...p,plan).id==="biblioteca_central"));}
 assert.equal(ghostSectorManifestations(sector,{...facts,registered:false},plan).length,0);
 const baseline={meshes:scene.meshes.length,mats:scene.materials.length,tex:scene.textures.length};
 let activeFacts=facts;const r=mountGhostSector(scene,parent,{sector,blocked,getFacts:()=>activeFacts,getPlan:()=>plan});
 r.update({x:100,z:100},0,null);assert.equal(r.snapshot().allocated,0);
 r.update({x:point[0],z:point[1]},1,null);
 let snap=r.snapshot();assert.equal(snap.active.length,1,id);assert(snap.groups<=2&&snap.triangles<=1800,JSON.stringify(snap));assert.equal(scene.lights.length,0);
 let actor=r.interaction({x:snap.active[0].x,z:snap.active[0].z});assert(actor,id);
 assert.equal(r.interaction({x:100,z:100}),null);
 const a={type:"observe-ghost",actor,room:sector},res=observeGhost(observed,facts,a);assert(res.changed);observed=res.observations;
 assert(!observeGhost(observed,facts,a).changed);assert(!observeGhost(undefined,facts,{...a,room:"court"}).changed);
 if(id==="Q24"){const frame=snap.active[0].frame;r.update({x:point[0],z:point[1]},5.1,null);assert.notEqual(r.snapshot().active[0].frame,frame);}
 r.update({x:100,z:100},6,null);assert.equal(r.snapshot().active.length,0);assert.equal(r.snapshot().allocated,1);
 assert.equal(r.interaction({x:point[0],z:point[1]}),null);
 activeFacts={...facts,registered:false};r.update({x:point[0],z:point[1]},7,null);assert.equal(r.snapshot().allocated,0);
 r.dispose();assert.deepEqual({meshes:scene.meshes.length,mats:scene.materials.length,tex:scene.textures.length},baseline);
 stats.push({id,triangles:snap.triangles,groups:snap.groups});
}
assert(validGhostObservations(observed)&&ghostObservationsCoherent(observed,facts));
assert.equal(ghostObservationView(observed).length,5);
assert(!ghostObservationsCoherent(observed,{...facts,selectedHouse:"Aurora"}));
assert(!ghostObservationsCoherent(observed,{...facts,accessEvents:[]}));
assert(!validGhostObservations({version:1,observed:["G05"]}));
assert(!validGhostObservations({version:1,observed:["Q24","Q24"]}));
assert.equal(ghostSectorManifestations("academic-clock-tower",facts,academicPlan("academic-clock-tower",{...state,permissions:[]})).length,0);
assert.equal(ghostSectorManifestations("residence-raizalta",{...facts,selectedHouse:"Aurora"}).length,0);
engine.dispose();
console.log("LOTE8_GHOST_6_IDENTITIES_5_NEW_MANIFESTATIONS_Q24_ONLY_COLLISION_PERMISSIONS_ATLAS_DISPOSAL_PASS",JSON.stringify(stats));
