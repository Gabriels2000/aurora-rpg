import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3,VertexBuffer} from "@babylonjs/core";
import {CEREMONY_ID,CEREMONY_QUESTIONS,emptyCeremonyProgress,canEnterCeremony,isCeremonyProgressValid,answerCeremony,canChooseCeremonyHouse,ceremonyRings,ceremonyRecommendation} from "./src/ceremony-state.js";
import {ceremonyPlan,ceremonyBlocked,canRestoreCeremonyPosition,makeCeremonyRoom} from "./src/ceremony-room.js";
import {validatePortableJourney} from "./src/journey.js";
const story={version:1,questStep:5,registration:0,selectedHouse:null,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]};
assert(canEnterCeremony(story));for(const invalid of [{questStep:4},{registration:1},{selectedHouse:"Aurora"},{spellUnlocked:false},{litLanterns:["lantern1","lantern1","lantern3"]}])assert(!canEnterCeremony({...story,...invalid}));
let progress=emptyCeremonyProgress();assert(!canChooseCeremonyHouse(progress,story,"Aurora"));assert(!answerCeremony(progress,story,"care").changed);
for(const q of CEREMONY_QUESTIONS){const next=answerCeremony(progress,story,q.choices.find(c=>c.house==="Aurora").id);assert(next.changed);progress=next.progress;}
assert.equal(ceremonyRings(progress).filter(x=>x.active).length,3);assert(ceremonyRings(progress).every(x=>x.house==="Aurora"));assert(canChooseCeremonyHouse(progress,story,"Raizalta"));assert(!canChooseCeremonyHouse(progress,story,"fake"));
assert.equal(ceremonyRecommendation(progress).id,"Aurora");
assert.equal(ceremonyRecommendation(emptyCeremonyProgress()),null);
let combinations=0;for(const a of CEREMONY_QUESTIONS[0].choices)for(const b of CEREMONY_QUESTIONS[1].choices)for(const c of CEREMONY_QUESTIONS[2].choices){
 const p={version:1,answers:[a.id,b.id,c.id]},r=ceremonyRecommendation(p),expected=[a,b,c].map(c=>c.house);
 const max=Math.max(...Object.values(r.counts));assert.equal(r.counts[r.id],max);
 if(r.tie)assert.equal(r.id,expected[2]);
 for(const house of ["Aurora","Brumafria","Raizalta"])assert(canChooseCeremonyHouse(p,story,house));
 combinations++;
}
assert.equal(combinations,27);
assert(!isCeremonyProgressValid(progress,{...story,questStep:4}));assert(isCeremonyProgressValid(progress,{...story,questStep:6,selectedHouse:"Raizalta"}));assert(isCeremonyProgressValid(undefined,{...story,questStep:6,selectedHouse:"Raizalta"}));
const backup=(s,pos)=>({format:"Aurora.1",records:[{version:1,room:CEREMONY_ID,...pos},s,null,null,null]});
assert(validatePortableJourney(backup({...story,ceremonyProgress:progress},ceremonyPlan.entry)));
assert.throws(()=>validatePortableJourney(backup({...story,ceremonyProgress:{version:1,answers:["care"]}},ceremonyPlan.entry)));
assert.throws(()=>validatePortableJourney(backup({...story,questStep:4},ceremonyPlan.entry)));
assert.throws(()=>validatePortableJourney(backup({...story,questStep:6,selectedHouse:"Aurora"},ceremonyPlan.entry)));
assert.throws(()=>validatePortableJourney(backup(story,ceremonyPlan.basin)));
assert(!ceremonyBlocked(0,-.25));assert(ceremonyBlocked(10,12));assert(ceremonyBlocked(0,-3.5));assert(canRestoreCeremonyPosition(story,0,9.9));
for(let z=0;z<10;z+=.25)assert(!ceremonyBlocked(0,z));
const engine=new NullEngine(),scene=new Scene(engine);let initial=scene.meshes.length,materials=scene.materials.length;
const chamber=makeCeremonyRoom(scene);let stats=chamber.stats();assert(stats.draws<=25&&stats.triangles<=25000&&stats.rings===3,JSON.stringify(stats));
const floor=chamber.root.getChildMeshes().find(m=>m.name.endsWith("-ardosia"));assert(floor.getVerticesData(VertexBuffer.NormalKind)[1]>.9,"floor must face the camera from above");
chamber.setProgress(emptyCeremonyProgress());chamber.setProgress({version:1,answers:["explore"]},{pulse:true,now:100});
chamber.updateView({position:new Vector3(0,10,-10),target:Vector3.Zero()},300);assert(chamber.stats().pulsing&&chamber.stats().upperHidden&&chamber.stats().litRings===1);
chamber.updateView({position:new Vector3(0,10,10),target:Vector3.Zero()},1000);assert(!chamber.stats().pulsing&&!chamber.stats().upperHidden&&!chamber.stats().ceilingVisible);
chamber.updateView({position:new Vector3(0,3,4),target:Vector3.Zero()},1100,{nearMode:true});assert(chamber.stats().ceilingVisible);
chamber.updateView({position:new Vector3(0,10,10),target:Vector3.Zero()},1200);assert(!chamber.stats().ceilingVisible);
assert(chamber.announce("Raizalta",1100));assert(chamber.dispose().remainingChildren===0);assert.equal(scene.meshes.length,initial);assert.equal(scene.materials.length,materials);
scene.dispose();engine.dispose();console.log("CEREMONY_STATE_GEOMETRY_SAVE_GATE_PASS",JSON.stringify(stats));
