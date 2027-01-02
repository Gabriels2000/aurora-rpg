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

const {advanceExplorationClock,formatGameTime,addBlockMinutes,normalizeBlockMinute,validBlockMinute,BLOCK_START_MINUTES}=await import("./src/school-day.js");
assert.equal(formatGameTime(12,0),"21:00");
assert.equal(formatGameTime(0,44),"07:44");
assert.equal(addBlockMinutes(0,44,100),44);
assert(!validBlockMinute(0,45));assert(!validBlockMinute(12,-1));assert.equal(normalizeBlockMinute(0,undefined),0);
let clock={block:0,minute:0,carry:0};
for(let i=0;i<80;i++)clock={block:0,...advanceExplorationClock(clock,.05,true)};
assert.equal(clock.minute,1);
const paused=advanceExplorationClock(clock,60000,false);assert.deepEqual(paused,{minute:clock.minute,carry:clock.carry});
const hiddenGap=advanceExplorationClock(clock,60000,true);assert.equal(hiddenGap.minute,clock.minute);
const oldNow=Date.now;try{Date.now=()=>999999999999999;assert.equal(formatGameTime(12,0),"21:00");assert.equal(advanceExplorationClock(clock,.05,true).minute,clock.minute);}finally{Date.now=oldNow;}
const fs=await import("node:fs");const schedule=JSON.parse(fs.readFileSync(new URL("./data/schedule.json",import.meta.url)));
assert.deepEqual(schedule.schoolWeek.dailyBlocks.map(b=>{const [h,m]=b.start.split(":").map(Number);return 60*h+m;}),BLOCK_START_MINUTES.slice(0,13));
console.log("INTERNAL_CLOCK_ACTIVE_MINUTES_PAUSE_DEVICE_TIME_AUTHORIZED_BLOCK_CAP_PASS");
