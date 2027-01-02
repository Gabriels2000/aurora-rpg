import assert from "node:assert/strict";
import {academicSectors,academicPlan,academicBlocked,canAccessAcademicSector,canAccessAcademicRoom,canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,normalizeAcademicAccess,isAcademicAccessValid,academicStateFor,academicStateFromSave,grantAcademicAccess} from "./src/academic-access.js";
const base={questStep:6,registration:5,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],selectedHouse:"Raizalta",prepared:true,year:1,masteredYear:0};
const fresh=normalizeAcademicAccess(undefined,base);
assert.equal(isAcademicAccessValid(fresh,base),true);assert.deepEqual(fresh.events,[]);assert(fresh.permanent.includes("academic-floor-2"));assert(fresh.permanent.includes("enfermaria"));assert(!fresh.permanent.includes("sala_dos_professores"));
assert.deepEqual(normalizeAcademicAccess(undefined,{...base,registration:4}),emptyAcademicAccess());
assert.equal(grantAcademicAccess(fresh,base,{sectorId:"academic-floor-4",actorId:"academic-info-sala_de_magia_i"}).changed,false,"future sector cannot unlock another by forged event");
assert.equal(grantAcademicAccess(fresh,{...base,registration:4},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).changed,false);
const orientation=grantAcademicAccess(fresh,base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(orientation.changed);assert(canAccessAcademicSector("academic-floor-4",academicStateFor(orientation.progress,base)));assert(canAccessAcademicSector("academic-floor-6",academicStateFor(orientation.progress,base)));assert(!canAccessAcademicSector("academic-floor-3",academicStateFor(orientation.progress,base)));
assert.equal(grantAcademicAccess(orientation.progress,base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).changed,false,"repeat grants must be idempotent");
let progress=fresh;
for(const e of ACADEMIC_ACCESS_EVENTS){const next=grantAcademicAccess(progress,base,{sectorId:e.source,actorId:e.actor});assert(next.changed,e.id);progress=next.progress;assert(isAcademicAccessValid(progress,base));}
const state=academicStateFor(progress,base);assert.equal(academicSectors.filter(s=>canAccessAcademicSector(s.id,state)).length,12);
for(const s of academicSectors)for(const r of s.rooms)if(r.year>1||r.restricted||r.permission||r.seal)assert(!canAccessAcademicRoom(s.id,r.id,state),"advanced/protected rooms must remain closed: "+r.id);
// A forged local/portable coordinate must not jump across a locked doorway.
let rejectedLocked=0,walkableLocked=0;
for(const sector of academicSectors){
  const layout=academicPlan(sector.id,state);
  for(const room of layout.rooms){
    if(!room.locked)continue;
    for(const [x,z] of [[room.x,room.z],[room.x,room.z+.7],[room.x+.7,room.z],[room.x-.7,room.z],[room.x,room.z-.7]]){
      if(!academicBlocked(sector.id,x,z,layout))walkableLocked++;
      assert(!canRestoreAcademicPosition(sector.id,x,z,state),"Locked room restore bypass: "+room.id);
      rejectedLocked++;
    }
  }
}
assert(rejectedLocked>0&&walkableLocked>0,"must exercise locked-room floor positions, not only walls");
const legal=academicPlan("academic-floor-2",state).rooms.find(r=>r.id==="orientacao_academica");
assert(canRestoreAcademicPosition("academic-floor-2",legal.x,legal.z,state));
console.log("ACADEMIC_LOCKED_INTERIOR_RESTORE_REJECTION_PASS",JSON.stringify({rejectedLocked,walkableLocked}));
assert(!canAccessAcademicRoom("academic-floor-4","sala_de_magia_ii",state));assert(canAccessAcademicRoom("academic-floor-4","sala_de_magia_i",state));
const future={...state,year:8,masteredYear:7};assert(canAccessAcademicRoom("academic-floor-4","sala_de_magia_i",future));assert(!canAccessAcademicRoom("academic-floor-4","sala_de_magia_ii",future));
const previouslyGrantedAdvanced={...state,year:1,masteredYear:0,permanentPermissions:[...state.permanentPermissions,"sala_de_magia_ii"]};assert(canAccessAcademicRoom("academic-floor-4","sala_de_magia_ii",previouslyGrantedAdvanced),"a later explicit permanent classroom grant must not re-lock when timetable/year changes");
assert(!canAccessAcademicRoom("academic-floor-4","sala_de_magia_ii",{...previouslyGrantedAdvanced,temporaryRestrictions:["sala_de_magia_ii"]}));
const temporary={...base,temporaryRestrictions:["academic-floor-4"]};assert(isAcademicAccessValid(progress,temporary),"temporary restriction may not revoke permanent history");
assert(!canAccessAcademicSector("academic-floor-4",academicStateFor(progress,temporary)));
const tampered={...progress,permanent:[...progress.permanent,"broken_seals_archive_section"]};assert.equal(isAcademicAccessValid(tampered,base),false);
assert.equal(isAcademicAccessValid({...progress,events:["north-tower-base"]},base),false);
assert.equal(isAcademicAccessValid({...progress,events:["invented-year8"]},base),false);
assert.deepEqual(normalizeAcademicAccess(tampered,base),fresh);
const saveStory={...base,academicAccess:progress};const restored=academicStateFromSave(saveStory,{cutsceneCompleted:true});assert(canRestoreAcademicPosition("academic-floor-4",0,-9,restored));assert(!canRestoreAcademicPosition("academic-floor-4",0,-9,academicStateFromSave(saveStory,{cutsceneCompleted:false})));assert(!canRestoreAcademicPosition("academic-floor-4",100,100,restored));
console.log("ACADEMIC_PERMANENT_YEAR1_INVITATIONS_AND_SAVE_VALIDATION_PASS",JSON.stringify({events:progress.events.length,permissions:progress.permanent.length}));
