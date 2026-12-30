import assert from "node:assert/strict";
import {createPracticeChallenge,verifiedPracticeChallenge,practiceChallengeProfile} from "./src/practice-challenge.js";
import {practiceAction,PRACTICE_STATIONS,validPractice} from "./src/practice-progress.js";
const facts={registered:true,accessEvents:["orientation-first-year"],practiceLessons:PRACTICE_STATIONS.map(s=>s.spell)};
let record;
for(const s of PRACTICE_STATIONS){
 const action={type:"cast",actor:s.id,spell:s.spell,room:"academic-floor-4"};
 const first=practiceAction(record,facts,action);assert(first.handled&&first.challengeRequired&&!first.changed&&!first.cast);
 assert(!practiceAction(record,{...facts,practiceLessons:[]},action).challengeRequired,"No material before theory");
 assert(!practiceAction(record,{...facts,accessEvents:[]},action).changed);
 assert(!practiceAction(record,facts,{...action,challengeReceipt:{spell:s.spell}}).changed,"No forged result");
 const cfg=practiceChallengeProfile(s.spell),challenge=createPracticeChallenge(s.spell);
 assert.equal(challenge.snapshot().phase,"aim");assert(!challenge.beginCharge());
 assert(!challenge.confirmAim().ok);assert(!challenge.aimAt(NaN));assert(challenge.aimAt((cfg.aim.min+cfg.aim.max)/2));
 assert(challenge.confirmAim().ok);assert(!challenge.aimAt(99));
 let success;
 if(cfg.mode==="translation"){
  assert(!challenge.moveAlong(80).ok,"No shortcut across the full rail");assert(!challenge.confirmMotion().ok);
  for(let n=10;n<=70;n+=10)assert(challenge.moveAlong(n).ok);assert(challenge.moveAlong(78).ok);
  success=challenge.confirmMotion();assert(!challenge.beginCharge());
 }else{
  assert(challenge.beginCharge());challenge.advance(9e5);assert(challenge.snapshot().charge<7,"A stalled frame must not skip the band");
  assert(!challenge.releaseCharge().ok);assert(challenge.beginCharge());challenge.advance(50);challenge.abortCharge();assert.equal(challenge.snapshot().charge,0);assert(!challenge.releaseCharge().ok);
  assert(challenge.beginCharge());for(let i=0;i<100;i++)challenge.advance(100);assert.equal(challenge.snapshot().charge,100);assert(!challenge.releaseCharge().ok);
  for(let i=0;i<cfg.pulses;i++){assert(challenge.beginCharge());while(challenge.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)challenge.advance(20);success=challenge.releaseCharge();assert(success.ok);if(i<cfg.pulses-1)assert(!success.receipt,"No unlock after just one required pulse");}
 }
 assert(success.ok&&verifiedPracticeChallenge(success.receipt,s.spell));assert(!verifiedPracticeChallenge(JSON.parse(JSON.stringify(success.receipt)),s.spell));
 assert(!verifiedPracticeChallenge(success.receipt,PRACTICE_STATIONS.find(o=>o.spell!==s.spell).spell));assert(!challenge.beginCharge());
 const qualified=practiceAction(record,facts,{...action,challengeReceipt:success.receipt});assert(qualified.changed&&qualified.cast===s.spell);record=qualified.practice;assert(validPractice(record));
 const repeat=practiceAction(record,facts,action);assert(!repeat.changed&&repeat.cast===s.spell&&!repeat.challengeRequired);
}
assert.deepEqual(record,{version:1,completed:["ventus","motus","aqua","flamma_minor"]});
assert.equal(createPracticeChallenge("lumen"),null);assert.equal(createPracticeChallenge("__proto__"),null);
console.log("PRACTICE_CHALLENGE_AIM_CHARGE_RETRY_CANCEL_NO_FORGERY_FOUR_CANONICAL_EFFECT_AUTHORITY_LEGACY_PASS");
