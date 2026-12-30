import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {trailFixture} from "./trail-fixture.mjs";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from "./src/narrative-engine.js";
import {trailActors,trailAction,trailAtlas,trailDone,TRAIL_STEPS,counselAction,counselDone,validTrail} from "./src/lote8-year1-mission-trail.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {mountTrailLandmarks} from "./src/lote8-trail-world.js";
import {validatePortableJourney} from "./src/journey.js";
import {campaignView,campaignAction} from "./src/lote8-campaign.js";
const f=trailFixture(),p=academicPlan(f.position.room,f.state),facts=narrativeFacts(f.story,f.wallet),base=f.story.narrativeProgress;
const actors=trailActors(p,academicBlocked,academicLocation);assert.equal(actors.length,3);
console.log("L8_TRAIL_ACTORS",JSON.stringify(actors));
const locked=p.rooms.filter(r=>r.locked);assert(locked.length>=4);
const act=(id,position,record,progress=base)=>trailAction(record,progress,facts,{type:"interact",actor:id,room:p.id,position},p,academicBlocked,academicLocation);
assert(!act(actors[0].id,{x:999,z:0},undefined).handled);
assert(!act(actors[0].id,actors[0],undefined,{...base,castleReview:undefined}).changed);
assert(!act(actors[1].id,actors[1],undefined).changed);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("root",scene),landmarks=mountTrailLandmarks(scene,root,p,academicBlocked,academicLocation);
assert.equal(scene.meshes.length,3);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);
landmarks.refresh({...base,castleReview:undefined},facts);assert(!landmarks.visible);
landmarks.refresh(base,facts);assert(landmarks.visible);
let record,story=f.story;
for(const [i,id] of TRAIL_STEPS.entries()){
 const actor=actors.find(a=>a.id===id);const r=act(id,actor,record);
 assert(r.changed);assert.equal(r.completed,i===4);record=r.record;
 story={...f.story,narrativeProgress:{...base,returnTrail:record}};
 const file=structuredClone(f.file);file.records[1]=story;
 assert.deepEqual(validatePortableJourney(file),file);assert(narrativeProgressCoherent(story.narrativeProgress,facts));
 const note=narrativeView(story.narrativeProgress,facts),mission=note.chapters[8].side.find(m=>m.id==="y1_ch09_trail");
 assert.equal(mission.status,i===4?"complete":"in_progress");
 assert.deepEqual(story.narrativeProgress.research,base.research);
 assert.equal(trailAtlas(record,p,academicBlocked,academicLocation).markers.length,Math.min(i+1,3));
 landmarks.refresh(story.narrativeProgress,facts);
 const cv=campaignView(story,f.wallet,{version:1,focus:"y1_ch09_trail",acknowledged:[]});
 if(i<4){assert.equal(cv.campaign.focus.id,"y1_ch09_trail");assert.equal(cv.campaign.focus.next.actor,TRAIL_STEPS[i+1]);}
}
assert(trailDone(record));
// Startup's legacy-night check intentionally ignores dependent chapter
// records; the optional trail MUST be included in that projection.
const nightOnly={...story.narrativeProgress,botany:undefined,historyInvestigation:undefined,runicReview:undefined,translation:undefined,castleReview:undefined,foundationAssessment:undefined,spellPractice:undefined,contacts:undefined,ghostObservations:undefined,signalNotebook:undefined};
assert(!narrativeProgressCoherent(nightOnly,facts));
assert(narrativeProgressCoherent({...nightOnly,returnTrail:undefined},facts));
assert(!act(actors[0].id,actors[0],record).changed);
const prepare=trailAction(record,base,facts,{type:"prepare-counsel",actor:actors[0].id,room:p.id,position:actors[0]},p,academicBlocked,academicLocation);assert(prepare.changed&&prepare.record.counsel==="prepared");
const prepared=prepare.record,guardian={x:-26.6,z:-37.6,y:0};const counsel=(r,type="interact",choice,pos=guardian)=>counselAction(r,{...base,returnTrail:r},facts,{type,choice,actor:"portrait",room:"hall",position:pos},hallBlocked);
assert(!validTrail({...record,visits:record.visits.slice(0,3),counsel:"prepared"}));assert(!counsel(record).handled);assert(!counsel(prepared,"answer","bounded",{...guardian,x:0}).handled);
assert(counsel(prepared).choices.length===3);assert(!counsel(prepared,"answer","route").changed);const resolved=counsel(prepared,"answer","bounded");assert(resolved.completed&&counselDone(resolved.record));assert(!counsel(resolved.record,"answer","bounded").changed);
for(const r of [prepared,resolved.record]){const q={...base,returnTrail:r},next={...f.story,narrativeProgress:q};assert(narrativeProgressCoherent(q,facts));assert.deepEqual(normalizeNarrativeProgress(q,facts).returnTrail,r);assert(validatePortableJourney({...f.file,records:[f.position,next,...f.file.records.slice(2)]}));assert.equal(campaignView(next,f.wallet).chapters[8].side[1].status,counselDone(r)?"complete":"in_progress");}
const atlas=trailAtlas(record,p,academicBlocked,academicLocation);assert(atlas.path.length>10);
assert(atlas.path.every(a=>!academicBlocked(p.id,a.x,a.z,p)));
for(let i=1;i<atlas.path.length;i++){const a=atlas.path[i-1],b=atlas.path[i];for(let t=0;t<=1;t+=.1)assert(!academicBlocked(p.id,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,p));}
assert.equal(atlas.markers.find(m=>m.safe).id,"trail-landing");
const bad={...story.narrativeProgress,returnTrail:{version:1,visits:["trail-storage"],safePoint:null}};
const badFile=structuredClone(f.file);badFile.records[1]={...f.story,narrativeProgress:bad};assert.throws(()=>validatePortableJourney(badFile),/incompatível/);
assert.deepEqual(normalizeNarrativeProgress(bad,facts),base);
landmarks.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.filter(m=>m.name.startsWith("Metal dos marcos")).length,0);engine.dispose();
console.log("L8_TRAIL_PHYSICAL_ANCHORS_SEQUENCE_CAUSAL_SAVE_NO_UNLOCK_ATLAS_MESH_DISPOSAL_PASS",JSON.stringify({visits:record.visits,pathPoints:atlas.path.length,lockedRooms:locked.length,draws:3,lights:0,textures:0}));
