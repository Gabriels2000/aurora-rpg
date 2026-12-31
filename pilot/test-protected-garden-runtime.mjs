import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {districtAuthorized,districtByGate,districtById,districtBlocked,allOutdoorDistricts,makeOutdoorDistrict} from "./src/outdoor-districts.js";
import {protectedGardenDistricts} from "./src/wildlife-annex-access.js";
import {gardenActors,gardenBlocked,gardenPlan} from "./src/greenhouse-garden.js";
import {emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,lessonRecord} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {readFileSync} from "node:fs";
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:emptyAcademicAccess(),lessonProgress:emptyLessonProgress()};
const add=(sectorId,actorId)=>{const r=grantAcademicAccess(story.academicAccess,{...story,prepared:true},{sectorId,actorId});assert(r.changed);story.academicAccess=r.progress;};
const checkpoint=structuredClone(story);
add("academic-floor-2","academic-info-orientacao_academica");add("garden","greenhouse-1");add("academic-floor-4","academic-info-sala_de_magia_i");
for(const d of protectedGardenDistricts){
 assert(!districtAuthorized(d.id,checkpoint,wallet));assert(!districtAuthorized(d.id,story,wallet));
 assert(districtByGate(d.gate.id)===d&&districtById(d.id)===d&&allOutdoorDistricts.includes(d));
 assert(gardenActors.some(x=>x===d.gate));assert(gardenPlan.anchors[d.gate.id]===d.gate);
 assert(!gardenBlocked(d.gate.x,d.gate.z));assert(!gardenBlocked(d.returnSpawn.x,d.returnSpawn.z));
 assert.throws(()=>validatePortableJourney({format:"Aurora.1",records:[{version:1,room:d.id,x:d.spawn.x,z:d.spawn.z},story,wallet,null,null]}));
}
function complete(id){
 const l=LESSONS.find(l=>l.id===id);assert(l,id);
 for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(story.lessonProgress,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);story.lessonProgress=r.progress;}
 assert(lessonRecord(story.lessonProgress,id).completed);
}
complete("y1_criaturas_intro_01");assert(districtAuthorized(protectedGardenDistricts[0].id,story,wallet));assert(!districtAuthorized(protectedGardenDistricts[1].id,story,wallet));
complete("y1_herbologia_01");complete("y1_defesa_mistica_01");
const eng=new NullEngine();
for(const d of protectedGardenDistricts){
 assert(districtAuthorized(d.id,story,wallet),d.id);
 const save={format:"Aurora.1",records:[{version:1,room:d.id,x:0,z:3},story,wallet,null,null]};
 assert(validatePortableJourney(save),d.id+" portable mid-bridge position");
 assert.throws(()=>validatePortableJourney({...save,records:[{...save.records[0],x:20,z:3},story,wallet,null,null]}));
 assert(!districtBlocked(d.id,d.spawn.x,d.spawn.z));
 const scene=new Scene(eng),sector=makeOutdoorDistrict(scene,d.id);
 assert.equal(sector.id,d.id);assert.equal(sector.stats.newLights,0);assert(sector.stats.triangles<=12000);assert(sector.stats.groups<=10);
 sector.updateView({x:0,z:-10},null,2000);sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();
}
const master=buildCastleMasterplan({courtyard:JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url))),academicState:academicStateFromSave(story,wallet),canEnterHall:true,canEnterGarden:true,canEnterCloister:false,canEnterDistrict:id=>districtAuthorized(id,story,wallet),canEnterResidence:()=>false,privateWingFor:()=>null,currentSector:"garden"});
for(const d of protectedGardenDistricts){
 assert(master.sectors.some(s=>s.id===d.id&&s.status==="accessible"));
 assert(master.edges.some(e=>e.from==="garden"&&e.to===d.id&&e.allowed));
 assert(master.edges.some(e=>e.to==="garden"&&e.from===d.id&&e.allowed));
 assert(!master.edges.some(e=>e.from==="hall"&&e.to===d.id));
}
assert.equal(master.counts.academicRooms,54);eng.dispose();console.log("PROTECTED_GARDEN_TWO_DISTRICTS_REAL_ACADEMIC_GATES_PORTABLE_BRIDGES_ATLAS_PASS");
