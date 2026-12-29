import assert from "node:assert/strict";
import { arrivalComplete,endDayStatus,nextScheduleBlock,nextArrivalDay } from "./src/school-day.js";
const state={scheduleReady:true,questStep:6,registration:5,prepared:true,spellUnlocked:true,
  selectedHouse:"Aurora",litLanterns:["lantern1","lantern2","lantern3"],actionDay:1,actionBlockIndex:12,arrivalDayClosed:false};
for(const change of [{questStep:5},{registration:4},{prepared:false},{spellUnlocked:false},{selectedHouse:null},{selectedHouse:"unknown"},{litLanterns:["lantern1","lantern1","lantern3"]},{litLanterns:["lantern1","lantern2"]}]){
  const incomplete={...state,...change};
  assert(!arrivalComplete(incomplete));
  assert.equal(endDayStatus(incomplete).enabled,false);
  assert.equal(nextArrivalDay(incomplete).ok,false);
}
assert.equal(endDayStatus({...state,scheduleReady:false}).enabled,false);
assert(arrivalComplete(state));
const next=nextArrivalDay(state);
assert.equal(next.ok,true);
assert.equal(next.actionDay,2);
assert.equal(next.actionBlockIndex,0);
assert.equal(next.arrivalDayClosed,true);
assert.equal(nextArrivalDay({...state,...next}).ok,false);
assert.equal(nextScheduleBlock(11,13,false),12);
assert.equal(nextScheduleBlock(12,13,false),12);
assert.equal(nextScheduleBlock(0,13,true),0);
assert.equal(nextScheduleBlock(2,0,false),2);
// Older calendars advanced on arbitrary dialogue. One explicit closure never
// manufactures another school day or loses the date already stored.
for(const legacyDay of [2,3,100]){
  const migrated=nextArrivalDay({...state,actionDay:legacyDay});
  assert.equal(migrated.actionDay,legacyDay);
  assert.equal(migrated.actionBlockIndex,0);
}
assert.equal(state.actionDay,1);
assert.equal(state.actionBlockIndex,12);
console.log("SCHOOL_DAY_GUARDS_NO_AUTOMATIC_ROLLOVER_AND_LEGACY_PASS");
