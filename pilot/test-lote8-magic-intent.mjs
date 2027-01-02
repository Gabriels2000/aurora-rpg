import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gardenBlocked} from "./src/greenhouse-garden.js";
import {LESSONS} from "./src/lesson-engine.js";
import {PRACTICE_STATIONS,practiceAction,practiceActor} from "./src/practice-progress.js";
import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./src/research-data.js";
import {emptyResearch,researchAction} from "./src/research-engine.js";
import {discoveries} from "./src/exploration.js";
import {stops,blocked as hallBlocked} from "./src/reception.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess,ACADEMIC_ACCESS_EVENTS} from "./src/academic-access.js";
import {LOTE8_MAGIC_IDS,planLote8Magic,canPresentLote8Magic,clearMagicLine} from "./src/lote8-magic-intent.js";
const mastery=n=>({version:1,records:Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|1[01])$/.test(l.id)&&Number(l.id.split("_").at(-1))<=n).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]))});
export const baseState={spellUnlocked:true,registered:true,accessEvents:["orientation-first-year"],lessonProgress:mastery(11)};
const demonstrated={...baseState,spellPractice:{version:1,completed:["ventus","motus","aqua","flamma_minor"]}};
const blocked=()=>false;
assert.equal(LOTE8_MAGIC_IDS.length,10);assert.equal(new Set(LOTE8_MAGIC_IDS).size,10);
assert(planLote8Magic({spell:"lumen",state:{spellUnlocked:true}}).ok);
assert(!planLote8Magic({spell:"clarus",state:{...baseState,lessonProgress:mastery(9)}}).ok);
assert.equal(planLote8Magic({spell:"ventus",state:baseState}).reason,"locked");
assert.equal(planLote8Magic({spell:"ventus",state:demonstrated}).reason,"target");
assert(!planLote8Magic({spell:"invented",state:demonstrated}).ok);
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(grant.changed);
const academic=academicStateFromSave({...base,academicAccess:grant.progress},{cutsceneCompleted:true});
const physicalPlan=academicPlan("academic-floor-4",academic);
const geometry=(x,z)=>academicBlocked("academic-floor-4",x,z,physicalPlan);
for(const s of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
 const action={type:"cast",room:"academic-floor-4",actor:s.id,spell:s.spell};
 const facts={registered:true,accessEvents:["orientation-first-year"],practiceLessons:LOTE8_MAGIC_IDS};
 const pending=practiceAction(undefined,facts,action);assert(pending.challengeRequired&&!pending.changed&&!pending.cast);
 const outcome=practiceAction(undefined,facts,{...action,challengeReceipt:earnedPracticeReceipt(s.spell)});assert.equal(outcome.cast,s.spell);assert(outcome.changed);
 const origin={x:s.approachX,z:s.z};
 const actualActor=practiceActor(s);
 const args={spell:s.spell,state:baseState,kind:"practice",room:"academic-floor-4",origin,actor:actualActor,authority:outcome,isBlocked:geometry};
 const plan=planLote8Magic(args);assert(plan.ok,s.id+" authored support approach: "+plan.message);
 assert.equal(plan.target.x,s.x);assert.equal(plan.target.z,s.z);assert.equal(plan.target.y,2.06);assert(plan.requiresCommit);assert(!canPresentLote8Magic(plan));assert(canPresentLote8Magic(plan,{committed:true}));
 assert.equal(planLote8Magic({...args,room:"hall"}).reason,"target");
 assert.equal(planLote8Magic({...args,actor:s}).reason,"target","A physical impact anchor cannot masquerade as the interaction actor");
 assert.equal(planLote8Magic({...args,actor:{...actualActor,x:actualActor.x+.5}}).reason,"target");
 assert.equal(planLote8Magic({...args,origin:{x:s.x+4,z:s.z}}).reason,"range");
 assert.equal(planLote8Magic({...args,isBlocked:undefined}).reason,"obstacle");
 const wallAt=origin.x+(s.x-origin.x)*.16;
 assert.equal(planLote8Magic({...args,isBlocked:(x,z)=>geometry(x,z)||Math.abs(x-wallAt)<.08}).reason,"obstacle");
 const wrongSpell=LOTE8_MAGIC_IDS.find(x=>x!==s.spell&&x!=="lumen"&&x!=="clarus");
 assert(!planLote8Magic({...args,spell:wrongSpell}).ok);
 const repeated=practiceAction({version:1,completed:[s.spell]},facts,action);assert(!repeated.changed);assert(repeated.cast);
 const repeat=planLote8Magic({...args,state:demonstrated,authority:repeated});assert(repeat.ok&&!repeat.requiresCommit&&canPresentLote8Magic(repeat));
}
assert(!clearMagicLine({x:0,z:0},{x:4,z:0},x=>x>1.9&&x<2.1));assert(clearMagicLine({x:0,z:0},{x:4,z:0},x=>x>3.6));
assert(!clearMagicLine({x:0,z:0},{x:4,z:0},()=>{throw Error("invalid collision")}));assert(!clearMagicLine({x:0,z:0},{x:20,z:0},blocked));
const medallion=RESEARCH_ACTORS.find(a=>a.id==="research-medallion");
const research={...emptyResearch(),consulted:true,authorized:true,inspected:true};
const r=researchAction(research,true,{registered:true,clarusDone:true},{actor:medallion.id,type:"cast",spell:"lumen"});
assert(r.changed&&r.cast==="lumen"&&r.rune==="ael");
const rargs={spell:"lumen",kind:"research",state:baseState,room:"court",actor:medallion,origin:{x:0,z:-7},authority:r,isBlocked:blocked};
const permitted=planLote8Magic(rargs);assert(permitted.ok&&permitted.requiresCommit);
assert(!planLote8Magic({...rargs,authority:{...r,rune:"lun"}}).ok);assert(!planLote8Magic({...rargs,room:"hall"}).ok);
const lantern={id:"lantern3",x:3.8,z:7.4,radius:1.9,lit:false};
const lanternArgs={spell:"lumen",kind:"arrival-lantern",state:{spellUnlocked:true,questStep:4},room:"court",actor:lantern,origin:{x:4.9,z:7.4},isBlocked:blocked};
assert(planLote8Magic(lanternArgs).ok);assert(!planLote8Magic({...lanternArgs,actor:{...lantern,lit:true}}).ok);
const seal=stops.find(a=>a.id==="seal");
assert(planLote8Magic({spell:"lumen",kind:"registration",state:{spellUnlocked:true,prepared:true,registration:3},room:"hall",actor:seal,origin:{x:0,z:-25},isBlocked:blocked}).ok);
const discovery=discoveries.find(a=>a.requiresLight);
assert(planLote8Magic({spell:"lumen",kind:"discovery",state:{spellUnlocked:true,prepared:true,discoveryClaimed:false},room:"hall",actor:discovery,origin:{x:discovery.x+.5,z:discovery.z},isBlocked:blocked}).ok);
// All ten real rune sites and the physical seal retain a valid clear
// approach under the canonical geometry after actual orientation grants.
let fullAccess=emptyAcademicAccess();
for(const event of ACADEMIC_ACCESS_EVENTS){const next=grantAcademicAccess(fullAccess,base,{sectorId:event.source,actorId:event.actor});assert(next.changed,event.id);fullAccess=next.progress;}
const fullAcademic=academicStateFromSave({...base,academicAccess:fullAccess},{cutsceneCompleted:true});
const meta=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url),"utf8"));
const courtBlocked=(x,z)=>meta.obstacles.some(o=>x>=o.minX-.34&&x<=o.maxX+.34&&z>=o.minZ-.34&&z<=o.maxZ+.34);
let realRuneLines=0;
for(const a of RESEARCH_ACTORS){
 const sectorPlan=a.room.startsWith("academic-")?academicPlan(a.room,fullAcademic):null;
 const collision=a.room==="court"?courtBlocked:a.room==="hall"?hallBlocked:a.room==="garden"?gardenBlocked:(x,z)=>academicBlocked(a.room,x,z,sectorPlan);
 const targets=RESEARCH_RUNES.filter(r=>r.actor===a.id);if(!targets.length)targets.push(a);
 for(const target of targets){let found=false;for(let range=.2;range<a.radius+.02&&!found;range+=.1)for(let i=0;i<48;i++){
  const angle=i*Math.PI/24,origin={x:a.x+range*Math.cos(angle),z:a.z+range*Math.sin(angle)};
  if(clearMagicLine(origin,target,collision)){found=true;break;}
 }assert(found,a.id+" has no valid physical casting approach");realRuneLines++;}
}
assert.equal(realRuneLines,11);
const before=JSON.stringify(demonstrated);
for(const spell of LOTE8_MAGIC_IDS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s))){const p=planLote8Magic({spell,state:demonstrated,mode:"review"});assert(p.ok&&p.visualOnly&&!p.requiresCommit);}
assert(!planLote8Magic({spell:"ventus",state:baseState,mode:"review"}).ok);
assert.equal(JSON.stringify(demonstrated),before);
console.log("LOTE8_MAGIC_SIX_CANONICAL_INTENTS_AUTHORITY_PREVIEW_OBSTACLE_REAL_STATION_COMMIT_REVIEW_NO_MUTATION_PASS");
