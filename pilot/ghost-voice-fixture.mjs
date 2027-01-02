import assert from "node:assert/strict";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {blocked} from "./src/reception.js";
export function ghostVoiceFixture(){
 const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,narrativeProgress:emptyNarrativeProgress()};
 const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
 const position={version:1,room:"hall",x:-15.5,z:-39.5};
 assert(!blocked(position.x,position.z));
 validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]});
 return {story,wallet,position};
}
