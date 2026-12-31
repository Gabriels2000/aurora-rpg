import assert from "node:assert/strict";
import {NullEngine,Scene,ArcRotateCamera,Vector3} from "@babylonjs/core";
import {herbariumFixture} from "./herbarium-fixture.mjs";
import {HERBARIUM_MISSION,HERBARIUM_FIELDS,herbariumActors,herbariumAction,herbariumEligible,herbariumDone,validHerbarium} from "./src/lote8-year1-mission-herbarium.js";
import {greenhousePlanters,gardenBlocked,gardenLocation,makeGreenhouseGarden} from "./src/greenhouse-garden.js";
import {greenhouseFixtureType,greenhouseFixtureArt} from "./src/lote8-greenhouse-model-art.js";
import {narrativeFacts,narrativeView,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {campaignView,campaignAction,CAMPAIGN_COUNTS} from "./src/lote8-campaign.js";
import {validatePortableJourney} from "./src/journey.js";
import {recordedAtlasDiscoveries} from "./src/ui/lote8-atlas.js";
const {story,wallet,position}=herbariumFixture(),facts=narrativeFacts(story,wallet),progress=story.narrativeProgress;
const [observe,desk]=herbariumActors(greenhousePlanters,gardenBlocked);assert(observe&&desk);
for(const a of [observe,desk])assert(!gardenBlocked(a.x,a.z)&&gardenLocation(a.x,a.z).id==="greenhouse-2");
for(let z=-3.8;z<2;z+=.1)assert(!gardenBlocked(0,z),"central aisle blocked");
const correct=Object.fromEntries(HERBARIUM_FIELDS.map(f=>[f.id,f.correct]));
const act=(record,actor,type,fields)=>herbariumAction(record,progress,facts,{type,actor:actor.id,room:"garden",position:{x:actor.x,y:0,z:actor.z},fields},[observe,desk],gardenBlocked);
assert(herbariumEligible(progress,facts));assert(!herbariumEligible({...progress,botany:undefined},facts));assert(!herbariumEligible(progress,{...facts,herbObservationDone:false}));
assert(!act(undefined,desk,"interact").changed);assert(!act(undefined,desk,"confirm").changed);
assert(!herbariumAction(undefined,progress,facts,{type:"interact",actor:observe.id,room:"hall",position:{...observe,y:0}},[observe,desk],gardenBlocked).handled);
assert(!herbariumAction(undefined,progress,facts,{type:"interact",actor:observe.id,room:"garden",position:{...observe,y:4}},[observe,desk],gardenBlocked).handled);
assert(!herbariumAction(undefined,progress,facts,{type:"interact",actor:observe.id,room:"garden",position:{...observe,x:observe.x-1,y:0}},[observe,desk],()=>true).handled);
const initial=campaignView(story,wallet);assert.equal(initial.chapters[4].side[0].id,HERBARIUM_MISSION);assert.equal(initial.chapters[4].side[0].status,"available");assert.equal(initial.chapters[4].side[0].checklist.length,3);
assert.equal(CAMPAIGN_COUNTS.structured,60);assert.equal(CAMPAIGN_COUNTS.planned,0);
const focus=campaignAction(undefined,story,wallet,{type:"focus",missionId:HERBARIUM_MISSION});assert(focus.ok);
const snapshots=[];
let a=act(undefined,observe,"interact");assert(a.changed&&a.record.stage==="observed");snapshots.push(a.record);
assert(!act(a.record,observe,"interact").changed);
assert(!act(a.record,desk,"submit",{...correct,part:"root"}).changed);
assert(act(a.record,desk,"interact").form);
a=act(a.record,desk,"submit",correct);assert(a.changed&&a.review&&a.record.stage==="draft");snapshots.push(a.record);
assert(!act(a.record,observe,"confirm").changed);
let revise=act(a.record,desk,"revise");assert(revise.record.stage==="observed");
a=act(revise.record,desk,"submit",correct);assert(a.changed);
a=act(a.record,desk,"confirm");assert(a.changed&&a.completed&&herbariumDone(a.record));snapshots.push(a.record);
assert(!act(a.record,desk,"confirm").changed);
for(const [i,record] of snapshots.entries()){
 const next={...story,narrativeProgress:{...progress,herbarium:record}},file={format:"Aurora.1",records:[position,next,wallet,null,null]};
 assert(narrativeProgressCoherent(next.narrativeProgress,facts));assert.deepEqual(normalizeNarrativeProgress(next.narrativeProgress,facts).herbarium,record);
 assert(validatePortableJourney(JSON.parse(JSON.stringify(file))));
 const view=campaignView(next,wallet,focus.record),m=view.chapters[4].side[0];assert.equal(m.checklist.filter(x=>x.done).length,i+1);assert.equal(m.status,i===2?"complete":"in_progress");
 assert.equal(view.herbariumEntries.length,i===2?1:0);assert.equal(recordedAtlasDiscoveries({herbarium:record}).length,i===2?1:0);
}
assert(!validHerbarium({...a.record,fields:{...correct,location:"botany"}}));
assert(!narrativeProgressCoherent({...progress,botany:undefined,herbarium:a.record},facts));
assert.throws(()=>validatePortableJourney({format:"Aurora.1",records:[position,{...story,narrativeProgress:{...progress,botany:undefined,herbarium:a.record}},wallet,null,null]}));
assert.equal(normalizeNarrativeProgress({...progress,botany:undefined,herbarium:a.record},facts).herbarium,undefined);
// Physical four herb fixtures replace the old generic planting beds on the
// same footprint; folded foliage and the 01 plaque do not add draw groups.
const herbFixtures=greenhousePlanters.filter(p=>greenhouseFixtureType(p).startsWith("herb-"));assert.equal(herbFixtures.length,4);
assert(herbFixtures.some(p=>greenhouseFixtureType(p)==="herb-preparation")&&herbFixtures.some(p=>greenhouseFixtureType(p)==="herb-trough"&&p.z> -2&&p.side===1));
const tagFixture=herbFixtures.find(p=>p.z> -2&&p.side===1),tag=greenhouseFixtureArt(tagFixture).filter(p=>p.kind==="box"&&p.mat==="iron"&&Math.abs(p.x-(tagFixture.x-.62))<.001);assert.equal(tag.length,6,"actual numeral plaque missing");
// Seen by a student in the west aisle, +Z is the left digit.
assert.equal(tag.filter(p=>p.z>tagFixture.z).length,4,"left digit must be zero");assert.equal(tag.filter(p=>p.z<tagFixture.z).length,2,"right digit must be one");
const e=new NullEngine(),s=new Scene(e),c=new ArcRotateCamera("test",1.41,.94,22,new Vector3(0,1.05,5.25),s);s.activeCamera=c;
const world=makeGreenhouseGarden(s),meshes=world.root.getChildMeshes(),triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);assert(meshes.length<=13&&triangles<=40000);assert.equal(s.lights.length,0);assert.deepEqual(s.textures.map(t=>t.name).sort(),["Aurora • água animada canal","Aurora • espécies botânicas atlas","Aurora • pátina mineral dos jardins"].sort());world.dispose();assert.equal(s.textures.length,0);assert.equal(world.root.getChildMeshes().length,0);e.dispose();
console.log("HERBARIUM_CANONICAL_3_PHYSICAL_STAGES_CAUSAL_SAVE_GUIDE_ATLAS_12_BATCH_PASS",{batches:meshes.length,triangles,structured:60});
