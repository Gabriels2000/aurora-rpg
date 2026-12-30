import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {researchAction} from "./src/research-engine.js";
import {narrativeFacts,applyCastleReviewAction,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {fragmentAction,fragmentTarget,fragmentsDone,validFieldNotes} from "./src/field-notes.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {validatePortableJourney} from "./src/journey.js";
import {campaignView} from "./src/lote8-campaign.js";
let {story,wallet}=trailFixture(),p=story.narrativeProgress,f=narrativeFacts(story,wallet);
const pre=fragmentAction(p,f,{actor:"portrait",room:"hall",type:"collect",position:{x:-26.6,z:-37.6,y:0}},hallBlocked);assert(!pre.changed);
const seal=researchAction(p.research,true,f,{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed);p={...p,research:seal.research};story={...story,narrativeProgress:p};f=narrativeFacts(story,wallet);
for(const [actor,room,choice] of [["academic-info-altar_dos_oito_selos","academic-basement","one-open"],["elowen","court","confirmed-report"]]){const r=applyCastleReviewAction(p,f,{type:"answer",actor,room,choice});assert(r.changed);p=r.progress;}story={...story,narrativeProgress:p};const initial=structuredClone(p);
const act=(a,type="collect",choice,extra={})=>fragmentAction(p,f,{type,actor:a.id,room:a.room,position:{x:a.x,y:0,z:a.z},choice,...extra},a.room==="hall"?hallBlocked:()=>false);
for(let i=0;i<3;i++){const a=fragmentTarget(p.fieldNotes);assert(!act(a,"collect",null,{position:{x:99,y:0,z:99}}).changed);
 let r=act(a);if(i===2){const mentorBlocked=(x,z)=>Math.abs(x)<=.91&&Math.abs(z+1.5)<=.91;const position={x:1.55,y:0,z:-1.5},action={type:"collect",actor:a.id,room:a.room,position};assert(fragmentAction(p,f,action,mentorBlocked).choices.length===3);assert(!fragmentAction(p,f,action,(x,z)=>mentorBlocked(x,z)||x>1.35&&x<1.45).handled);assert(!fragmentAction(p,f,{...action,position:{x:.25,y:0,z:-1.5}},mentorBlocked).handled);assert(r.choices.length===3);assert(!act(a,"answer","authorship").changed);r=act(a,"answer","separate");}assert(r.changed);p={...p,fieldNotes:r.record};assert(narrativeProgressCoherent(p,f));assert.deepEqual(normalizeNarrativeProgress(p,f),p);
 const next={...story,narrativeProgress:p};assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:a.room,x:a.x,z:a.z},next,wallet,null,null]}));assert.equal(campaignView(next,wallet).chapters[10].side[0].status,i===2?"complete":"in_progress");
}
assert(fragmentsDone(p.fieldNotes));assert.deepEqual(p.research,initial.research);assert(!validFieldNotes({...p.fieldNotes,fragments:["report"]}));assert(!fragmentTarget(p.fieldNotes));assert.deepEqual(normalizeNarrativeProgress({...p,fieldNotes:{...p.fieldNotes,catalog:true,fragments:["report"]}},f).fieldNotes,{version:1,catalog:true,greenhouses:[]});
console.log("FOUNDATION_FRAGMENTS_ORIGINAL_SOURCES_AFTER_SEAL_PORTABLE_NO_REWARD_PASS");
