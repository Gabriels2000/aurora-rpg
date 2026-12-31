import {CORUJAL_ID} from "./src/corujal.js";
import {outdoorDistricts,districtAuthorized} from "./src/outdoor-districts.js";
import {canEnterCeremony,CEREMONY_ID} from "./src/ceremony-state.js";
import {CLOISTER_ID,cloisterAuthorized,cloisterPlan,cloisterGate,cloisterReturn} from "./src/cloister-court.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {academicSectors,academicPlan,canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {academicStateFromSave,ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {plan as hallPlan,wingRooms} from "./src/reception.js";
import {gardenPlan,gardenAuthorized} from "./src/greenhouse-garden.js";
import {canEnterResidence,residencePlan} from "./src/house-residence.js";
import {canEnterPrivateWing} from "./src/residence-wings.js";
import {validatePortableJourney} from "./src/journey.js";
const courtyard=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url)));
const initial={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]};
const admitted={...initial,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],housingWing:"feminina"};
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
function master(story,economy,room="court"){
 const garden=!!gardenAuthorized(story,economy);
 return buildCastleMasterplan({courtyard,academicState:academicStateFromSave(story,economy),canEnterHall:story.questStep===6&&!!economy?.cutsceneCompleted,canEnterCeremony:canEnterCeremony(story),canEnterGarden:garden,canEnterCloister:cloisterAuthorized(story,economy),canEnterDistrict:id=>districtAuthorized(id,story,economy),canEnterResidence:id=>garden&&canEnterResidence(id,story),privateWingFor:id=>canEnterPrivateWing(story.housingWing,{ownHouse:id===story.selectedHouse?.toLowerCase(),registration:story.registration,selectedWing:story.housingWing})?story.housingWing:null,currentSector:room});
}
const start=master(initial,null);
assert.equal(start.counts.levels,8);
assert.equal(start.counts.academicRooms,academicSectors.reduce((n,d)=>n+d.rooms.length,0)+1);
assert.equal(start.counts.academicRooms,54);assert(start.sectors.find(s=>s.id==="academic-floor-2").rooms.some(r=>r.id==="sala_detencao"));
assert.equal(start.counts.accessibleAcademic,0);
assert.equal(start.counts.accessibleSectors,1);
assert(start.edges.every(e=>!e.allowed));
assert.equal(start.sectors.find(s=>s.id===CLOISTER_ID).status,"locked");
assert(outdoorDistricts.every(d=>start.sectors.find(s=>s.id===d.id).status==="locked"));
assert.equal(start.counts.sectors,30);
assert(["magical-wildlife-reserve","dangerous-greenhouse"].every(id=>start.sectors.find(s=>s.id===id)?.status==="locked"));
assert.equal(start.sectors.find(s=>s.id==="sanctuary-springs").status,"locked");
const ceremonial=master({...admitted,questStep:5,registration:0,selectedHouse:null,housingWing:null},null);
assert.equal(ceremonial.sectors.find(s=>s.id===CEREMONY_ID).status,"accessible");
assert(ceremonial.edges.some(e=>e.from==="court"&&e.to===CEREMONY_ID&&e.allowed));
assert(!ceremonial.edges.some(e=>e.to==="hall"&&e.allowed));
const enrolled=master(admitted,wallet);
assert.equal(enrolled.sectors.find(s=>s.id===CORUJAL_ID).status,"locked");
assert.equal(enrolled.sectors.find(s=>s.id===CEREMONY_ID).status,"locked");
assert.equal(enrolled.counts.accessibleAcademic,5);
assert.equal(enrolled.sectors.find(s=>s.id===CLOISTER_ID).status,"locked");
assert(outdoorDistricts.every(d=>enrolled.sectors.find(s=>s.id===d.id).status==="locked"));
assert.equal(enrolled.edges.filter(e=>e.mode==="physical-stair"&&e.allowed).length,2);
assert(enrolled.edges.some(e=>e.mode==="physical-stair-return"&&e.allowed));
assert(enrolled.sectors.find(s=>s.id==="residence-aurora").rooms.filter(r=>r.wing).every(r=>(r.wing==="feminina")===(r.status==="accessible")));
assert(enrolled.sectors.filter(s=>["residence-brumafria","residence-raizalta"].includes(s.id)).every(s=>s.rooms.every(r=>r.status==="locked")));
assert(enrolled.sectors.find(s=>s.id==="garden").status==="accessible");
let access=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){
 const result=grantAcademicAccess(access,{...admitted,prepared:true},{sectorId:e.source,actorId:e.actor});
 assert(result.changed,e.id);access=result.progress;
}
const story={...admitted,academicAccess:access},complete=master(story,wallet,"academic-floor-6"),state=academicStateFromSave(story,wallet);
assert.equal(complete.counts.accessibleAcademic+complete.counts.lockedAcademic,54);
assert.equal(complete.sectors.find(s=>s.id===CORUJAL_ID).status,"accessible");assert(complete.edges.some(e=>e.from==="academic-floor-2"&&e.to===CORUJAL_ID&&e.allowed));assert.equal(complete.sectors.find(s=>s.id===CORUJAL_ID).rooms.length,3);
assert.equal(complete.counts.sectors,30);assert.equal(complete.counts.accessibleSectors,25);
assert(complete.counts.lockedAcademic>0);
assert.equal(complete.sectors.find(s=>s.id==="sanctuary-springs").status,"accessible");
assert(complete.edges.some(e=>e.from==="hall"&&e.to==="sanctuary-springs"&&e.allowed));
assert(complete.edges.some(e=>e.from==="sanctuary-springs"&&e.to==="hall"&&e.allowed));
for(const d of outdoorDistricts){assert.equal(complete.sectors.find(s=>s.id===d.id).status,"accessible");assert.deepEqual(complete.sectors.find(s=>s.id===d.id).bounds,d.plan.bounds);assert(complete.edges.some(e=>e.from===CLOISTER_ID&&e.to===d.id&&e.allowed&&e.fromActor===d.gate.id));assert(complete.edges.some(e=>e.from===d.id&&e.to===CLOISTER_ID&&e.allowed&&e.fromActor===d.ret.id));}
const cl=complete.sectors.find(s=>s.id===CLOISTER_ID);assert.equal(cl.status,"accessible");assert.deepEqual(cl.bounds,cloisterPlan.bounds);assert(complete.edges.some(e=>e.from==="court"&&e.to===CLOISTER_ID&&e.allowed&&e.fromActor===cloisterGate.id));assert(complete.edges.some(e=>e.from===CLOISTER_ID&&e.to==="court"&&e.allowed&&e.fromActor===cloisterReturn.id));
assert.equal(complete.sectors.find(s=>s.id==="academic-floor-6").rooms.find(r=>r.restricted).status,"locked");
assert.equal(complete.sectors.find(s=>s.id==="academic-basement").rooms.find(r=>r.id==="camara_da_primeira_luz").status,"locked");
for(const d of academicSectors){
 const s=complete.sectors.find(s=>s.id===d.id),p=academicPlan(d.id,state);
 assert.deepEqual(s.bounds,p.bounds);
 assert.equal(s.rooms.length,p.rooms.length+(d.id==="academic-floor-6"?1:0));
 if(d.id==="academic-floor-6"){const f=s.rooms.find(r=>r.id==="biblioteca_proibida");assert.equal(f.status,"locked");assert.equal(f.bounds,null);assert.equal(f.anchor,null);}
 for(const r of p.rooms){
  const m=s.rooms.find(x=>x.id===r.id);
  assert.deepEqual(m.bounds,{minX:r.minX,maxX:r.maxX,minZ:r.minZ,maxZ:r.maxZ});
  assert.equal(m.status,r.locked?"locked":"accessible");
 }
 assert(canRestoreAcademicPosition(d.id,p.entry.x,p.entry.z,state),d.id);
 const backup={format:"Aurora.1",records:[{version:1,room:d.id,x:p.entry.x,z:p.entry.z},story,wallet,null,null]};
 assert.deepEqual(validatePortableJourney(backup),backup);
 if(d.parent){
  assert(!complete.edges.some(e=>e.to===d.id&&e.from==="hall"),d.id);
  assert(complete.edges.some(e=>e.to===d.id&&e.from===d.parent&&e.mode==="room-link"&&e.allowed),d.id);
  assert(complete.edges.some(e=>e.from===d.id&&e.to===d.parent&&e.mode==="return"&&e.allowed),d.id);
 }
}
assert.deepEqual(complete.sectors.find(s=>s.id==="hall").bounds,hallPlan.bounds);
assert.deepEqual(complete.sectors.find(s=>s.id==="garden").bounds,gardenPlan.bounds);
assert.deepEqual(complete.sectors.find(s=>s.id==="residence-aurora").bounds,residencePlan("aurora","feminina").bounds);
assert(complete.sectors.find(s=>s.id==="hall").rooms.some(r=>r.id===wingRooms[0].id));
for(const s of complete.sectors)assert(s.footprint>0 && s.footprint<=(s.bounds.maxX-s.bounds.minX)*(s.bounds.maxZ-s.bounds.minZ)+1e-8,s.id);
for(const e of complete.edges){assert(e.fromAnchor&&e.toAnchor);if(e.allowed)assert(complete.sectors.find(s=>s.id===e.from).status==="accessible"&&complete.sectors.find(s=>s.id===e.to).status==="accessible");}
// Atlas must not accept counterfeit permission lists from an invalid save.
const forged=master({...admitted,academicAccess:{version:1,events:[],permanent:["academic-floor-8"]}},wallet);
assert.equal(forged.sectors.find(s=>s.id==="academic-floor-8").status,"locked");
console.log("CASTLE_MASTERPLAN_LIVE_GEOMETRY_GATES_ROUTES_AND_12_RESTORES_PASS",JSON.stringify({initial:start.counts,admitted:enrolled.counts,year1:complete.counts,links:complete.edges.filter(e=>e.mode==="room-link").length}));
