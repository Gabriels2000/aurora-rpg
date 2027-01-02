import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {DEFAULT_PLAYER_NAME,PLAYER_PORTRAIT,sanitizePlayerName,validPlayerName,restorePlayerName} from "./src/player-profile.js";
import {validatePortableJourney} from "./src/journey.js";
assert.equal(DEFAULT_PLAYER_NAME,"Gabriel");assert.equal(restorePlayerName(undefined),"Gabriel");assert.equal(sanitizePlayerName("  Gabriel  Schmitz "),"Gabriel Schmitz");assert.equal(sanitizePlayerName("João d’Ávila"),"João d’Ávila");
for(const invalid of [null,2,"", "a".repeat(33),"<script>alert()</script>","🌟","A\nB\0"]){assert(!validPlayerName(invalid));assert.equal(restorePlayerName(invalid),"Gabriel");}
assert(validPlayerName(undefined));assert(validPlayerName("Gabriel"));assert(!validPlayerName("  Gabriel "));
const path=new URL("./public"+PLAYER_PORTRAIT,import.meta.url),b=readFileSync(path);assert(b.subarray(0,4).toString()==="RIFF"&&b.subarray(8,12).toString()==="WEBP");assert(statSync(path).size<65536);
const story={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[],playerName:"Gabriel"},position={version:1,room:"court",x:1.5,z:8},wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:false};
const packet={format:"Aurora.1",records:[position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
const old=structuredClone(packet);delete old.records[1].playerName;assert.deepEqual(validatePortableJourney(old),old);
const forged=structuredClone(packet);forged.records[1].playerName="<bad>";assert.throws(()=>validatePortableJourney(forged));console.log("PLAYER_PROFILE_GABRIEL_DEFAULT_ACCENTED_NAME_PORTABLE_LEGACY_SAFE_LOCAL_PORTRAIT_PASS");
