// Prior Chapter 4 checkpoint, no optional portrait objective initialized.
import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {emptyResearch} from "./src/research-engine.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {portraitsEligible} from "./src/lote8-year1-mission-portraits.js";
import {validatePortableJourney} from "./src/journey.js";
import {blocked} from "./src/reception.js";
export function portraitAccountsFixture(){
 const f=trailFixture(),s=f.story;
 const story={...s,actionDay:2,actionBlockIndex:0,narrativeProgress:{version:1,guardian:s.narrativeProgress.guardian,research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,runes:["ael","lun"]}}};
 const position={version:1,room:"hall",x:-26.5,z:-39.5};
 assert(!blocked(position.x,position.z));assert(portraitsEligible(story.narrativeProgress,narrativeFacts(story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,story,f.wallet,null,null]});
 return {story,wallet:f.wallet,position};
}
