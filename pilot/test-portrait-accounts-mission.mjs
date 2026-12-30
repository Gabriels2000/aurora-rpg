import assert from "node:assert/strict";
import {portraitAccountsFixture} from "./portrait-accounts-fixture.mjs";
import {CONTRADICTION_ACTORS,CONTRADICTION_FRAMES,PORTRAIT_SOURCE,PORTRAIT_MISSION,portraitsAction,portraitAccountsDone,ARCHITECT_ACCOUNT} from "./src/lote8-year1-mission-portraits.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from "./src/narrative-engine.js";
import {campaignView,campaignAction,CAMPAIGN_COUNTS} from "./src/lote8-campaign.js";
import {validatePortableJourney} from "./src/journey.js";
import {discoveries} from "./src/exploration.js";
import {blocked,wingRooms} from "./src/reception.js";
const {story,wallet,position}=portraitAccountsFixture(),facts=narrativeFacts(story,wallet),p0=structuredClone(story.narrativeProgress);
let p=structuredClone(p0);const [a,b]=CONTRADICTION_ACTORS,source=discoveries.find(d=>d.id===PORTRAIT_SOURCE),room=wingRooms.find(r=>r.id==="portraits");
assert.equal(source.item.detail,ARCHITECT_ACCOUNT);assert(!blocked(source.x,source.z));
for(const [i,f] of CONTRADICTION_FRAMES.entries()){assert.equal(f.z,room.minZ+.24);assert.equal(f.x,CONTRADICTION_ACTORS[i].x);assert(!blocked(CONTRADICTION_ACTORS[i].x,CONTRADICTION_ACTORS[i].z));assert(Math.abs(CONTRADICTION_ACTORS[i].z-f.z-1.16)<1e-8);}
function action(actor,type="interact",answer,pos={x:actor.x,z:actor.z,y:0},room="hall",collision=blocked){
 const r=portraitsAction(p.portraitAccounts,p,facts,{actor,type,answer,position:pos,room},collision);if(r.changed)p={...p,portraitAccounts:r.record};return r;
}
const file=()=>({format:"Aurora.1",records:[position,{...story,narrativeProgress:p},wallet,null,null]});
assert.equal(CAMPAIGN_COUNTS.structured,59);assert(campaignAction(undefined,story,wallet,{type:"focus",missionId:PORTRAIT_MISSION}).ok);
assert(!action(a,"interact",null,{x:0,z:0,y:0}).handled);
assert(!action(a,"interact",null,{x:a.x,z:a.z,y:3}).handled);
assert(!action(a,"interact",null,{x:a.x,z:a.z,y:0},"garden").handled);
assert(!action(a,"interact",null,{x:a.x,z:a.z,y:0},"hall",()=>true).handled);
assert(!action(source).changed);
// Both orderings are allowed, no false chronology or forced order.
assert(action(b).changed);assert(!action(b).changed);assert(!action(source).changed);
assert(action(a).changed);assert.deepEqual(p.portraitAccounts.heard,[b.id,a.id]);
assert(!action(source,"answer",{first:"mark-first",second:"corridor-first",conclusion:"insufficient"}).changed);
assert(action(source).changed);assert(!action(source,"answer",{first:"mark-first",second:"corridor-first",conclusion:"author"}).changed);
assert(action(source,"answer",{first:"mark-first",second:"corridor-first",conclusion:"insufficient"}).completed);
assert(portraitAccountsDone(p.portraitAccounts));assert(!action(a).changed);assert.match(action(a).message,/Lembro da nossa comparação/);assert(!action(source).changed);
assert.deepEqual(p.research,p0.research);assert(!p.research.ghostConsulted);assert(!p.portraitPassage);
assert(narrativeProgressCoherent(p,facts));assert.deepEqual(normalizeNarrativeProgress(p,facts),p);assert(validatePortableJourney(file()));
assert(narrativeView(p,facts).fieldNotes.some(n=>n.title.includes("divergência")));assert.equal(campaignView({...story,narrativeProgress:p},wallet).chapters[3].side[0].status,"complete");
const bad=structuredClone(file());bad.records[1].narrativeProgress.portraitAccounts.heard.pop();assert.throws(()=>validatePortableJourney(bad),/incompatível/);assert(!normalizeNarrativeProgress(bad.records[1].narrativeProgress,facts).portraitAccounts);
const noPage=structuredClone(file());noPage.records[2].inventory=noPage.records[2].inventory.filter(i=>i.id!=="aurora_page_first_architects");assert.throws(()=>validatePortableJourney(noPage),/incompatível/);
const wrong=structuredClone(file());wrong.records[1].narrativeProgress.portraitAccounts.answer.conclusion="chronology";assert.throws(()=>validatePortableJourney(wrong),/incompatível/);
console.log("PORTRAIT_TWO_EXISTING_FRAMES_REAL_SOURCE_DIVERGENCE_PORTABLE_NO_UNLOCK_PASS");
