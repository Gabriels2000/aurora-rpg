import assert from "node:assert/strict";
import {portraitAccountsFixture} from "./portrait-accounts-fixture.mjs";
import {coopEligible} from "./src/lote8-year1-mission-coop.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {blocked} from "./src/reception.js";
import {validatePortableJourney} from "./src/journey.js";
export function clubCoopFixture(){
 const f=portraitAccountsFixture(),position={version:1,room:"hall",x:36.8,z:-53.9};
 assert(!blocked(position.x,position.z)&&coopEligible(f.story.narrativeProgress,narrativeFacts(f.story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,f.story,f.wallet,null,null]});
 return {...f,position};
}
