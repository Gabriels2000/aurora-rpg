import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {archiveEligible} from "./src/lote8-year1-mission-archive.js";
import {narrativeFacts} from "./src/narrative-engine.js";
export function archiveIndexFixture(){
 const f=trailFixture(),p=f.story.narrativeProgress;
 const story={...f.story,narrativeProgress:{version:1,guardian:p.guardian,research:p.research,botany:p.botany,historyInvestigation:p.historyInvestigation}},position={version:1,room:"academic-floor-6",x:0,z:-8.6};
 assert(archiveEligible(story.narrativeProgress,narrativeFacts(story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,story,f.wallet,null,null]});
 return {...f,story,position};
}
