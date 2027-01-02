// Run after applying the separate integration diff or its equivalent merge.
import assert from "node:assert/strict";
import {emptyNarrativeProgress,narrativeFacts,normalizeNarrativeProgress,narrativeView} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {observeGhost} from "./src/lote8-ghost-canon.js";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Raizalta",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS.slice(0,2)){
 const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed);access=r.progress;
}
const story={...base,academicAccess:access,narrativeProgress:emptyNarrativeProgress()};
const facts=narrativeFacts(story,wallet);
const backup=(s)=>({format:"Aurora.1",records:[{version:1,room:"hall",x:0,z:-40},s,wallet,{version:1,hp:76,maxHp:100},null]});
for(const [id,identity,form,room] of [["ghost_brumafria","ghost_brumafria","spirit","hall"],["ghost_raizalta","ghost_raizalta","spirit","residence-raizalta"],["ghost_archive","ghost_archive","spirit","academic-floor-6"],["G06","G06","spirit","garden"],["Q24","G05","portrait","academic-clock-tower"]]){
 const a={type:"observe-ghost",actor:{id,identity,form},room},r=observeGhost(story.narrativeProgress.ghostObservations,facts,a);assert(r.changed,id);
 story.narrativeProgress={...story.narrativeProgress,ghostObservations:r.observations};
 assert(!observeGhost(r.observations,facts,a).changed);
 assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,facts),story.narrativeProgress);
 assert.deepEqual(validatePortableJourney(backup(story)),backup(story));
}
assert.equal(narrativeView(story.narrativeProgress,facts).ghostObservations.length,5);
const forged=structuredClone(story);forged.narrativeProgress.ghostObservations.observed.push("G05");
assert.throws(()=>validatePortableJourney(backup(forged)),/incompatível/);
assert.equal(normalizeNarrativeProgress(forged.narrativeProgress,facts).ghostObservations,undefined);
assert.throws(()=>validatePortableJourney(backup({...story,academicAccess:emptyAcademicAccess()})),/incompatível/);
assert.throws(()=>validatePortableJourney(backup({...story,selectedHouse:"Aurora"})),/incompatível/);
console.log("LOTE8_GHOST_OBSERVATIONS_PORTABLE_V1_COMPATIBLE_STRICT_GATES_NO_DUPLICATION_PASS");
