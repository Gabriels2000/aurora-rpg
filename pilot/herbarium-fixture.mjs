// Prior validated narrative checkpoint only; no Herbarium objective exists
// in this fixture. Retain the completed Chapter 5 observations and remove
// the later investigation fields from the shared Year 1 fixture.
import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {herbariumEligible} from "./src/lote8-year1-mission-herbarium.js";
import {narrativeFacts} from "./src/narrative-engine.js";
export function herbariumFixture(){
 const f=trailFixture(),p=f.story.narrativeProgress;
 const story={...f.story,narrativeProgress:{version:1,guardian:p.guardian,research:p.research,botany:p.botany}};
 const position={version:1,room:"garden",x:0,z:5.25};
 assert(herbariumEligible(story.narrativeProgress,narrativeFacts(story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,story,f.wallet,null,null]});
 return {story,wallet:f.wallet,position};
}
