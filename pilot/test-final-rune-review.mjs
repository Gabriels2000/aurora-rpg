import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {finalRuneReviewAction,runeReviewDone,validTranslation,REVIEW_STEPS} from "./src/rune-translation.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./src/research-data.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {planLote8Magic,canPresentLote8Magic} from "./src/lote8-magic-intent.js";
import {validatePortableJourney} from "./src/journey.js";
import {campaignView} from "./src/lote8-campaign.js";
let {story,wallet}=trailFixture(),p=story.narrativeProgress,f=narrativeFacts(story,wallet);
const byId=id=>RESEARCH_ACTORS.find(a=>a.id===id),med=byId("research-medallion"),mor=byId("research-mor"),vor=byId("research-vor");
const act=(a,type,spell,extra={})=>finalRuneReviewAction(p,f,{actor:a.id,room:a.room,position:{x:a.x,y:0,z:a.z},type,spell,...extra},a.room==="hall"?hallBlocked:()=>false);
assert(!act(mor,"cast","clarus").changed);assert(!act(med,"cast","lumen").changed);assert(!act(med,"review-start",null,{position:{x:25,y:0,z:0}}).changed);
const before=structuredClone(p),r=act(med,"review-start");assert(r.changed);p={...p,translation:r.record};
for(const [i,a,spell,id] of [[2,med,"lumen","ael"],[3,med,"clarus","lun"],[4,mor,"clarus","mor"],[5,vor,"lumen","vor"]]){
 assert(!act(a,"cast",spell==="lumen"?"clarus":"lumen").changed);const q=act(a,"cast",spell);assert(q.changed&&q.rune===id);const intent=planLote8Magic({spell,kind:"research",state:{registered:true,spellUnlocked:true,lessonProgress:story.lessonProgress,accessEvents:story.academicAccess.events},room:a.room,origin:{x:a.x,y:0,z:a.z},actor:a,authority:q,isBlocked:a.room==="hall"?hallBlocked:()=>false});assert(intent.ok,intent.message);assert(!canPresentLote8Magic(intent)&&canPresentLote8Magic(intent,{committed:true}));p={...p,translation:q.record};assert.deepEqual(p.translation.review,REVIEW_STEPS.slice(0,i));assert(narrativeProgressCoherent(p,f));assert.deepEqual(normalizeNarrativeProgress(p,f),p);const s={...story,narrativeProgress:p};assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:a.room,x:a.x,z:a.z},s,wallet,null,null]}));assert.equal(campaignView(s,wallet).chapters[9].side[1].status,i===5?"complete":"in_progress");
}
assert(runeReviewDone(p.translation));assert(!act(vor,"cast","lumen").changed);assert.deepEqual(p.research,before.research);assert(!validTranslation({...p.translation,review:["start","vor"]}));assert.deepEqual(normalizeNarrativeProgress({...p,translation:{...p.translation,review:["start","vor"]}},f).translation,before.translation);
console.log("FINAL_RUNIC_REVIEW_ACTUAL_CANON_TARGETS_INTENT_WRONG_SPELL_ORDER_PORTABLE_NO_UNLOCK_PASS");
