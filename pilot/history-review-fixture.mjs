import assert from "node:assert/strict";
import {archiveIndexFixture} from "./archive-index-fixture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {reviewEligible} from "./src/lote8-year1-mission-history-review.js";
import {narrativeFacts} from "./src/narrative-engine.js";
export function historyReviewFixture(){
 const f=archiveIndexFixture(),position={version:1,room:"academic-library-mezzanine",x:0,z:-25.56};
 assert(reviewEligible(f.story.narrativeProgress,narrativeFacts(f.story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,f.story,f.wallet,null,null]});
 return {...f,position};
}
