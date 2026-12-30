import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {trailFixture} from "./trail-fixture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {narrativeFacts,normalizeNarrativeProgress,narrativeProgressCoherent} from "./src/narrative-engine.js";
import {academicPlan,academicBlocked,academicLocation,canAccessAcademicRoom,canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {createDissipatioSelection} from "./src/defense-dissipatio-foundation.js";
import {DISSIPATIO_LIBRARY_PATTERN} from "./src/dissipatio-ambient.js";
import {FORBIDDEN_SECTOR,FORBIDDEN_GHOST,FORBIDDEN_ROOM,eligibleForbidden,forbiddenAction,forbiddenHeight,detectedByPatrol,mountForbiddenLibrary} from "./src/forbidden-library.js";
import {validatePortableJourney} from "./src/journey.js";
const f=trailFixture(),story=structuredClone(f.story);
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=fixtureAction(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
const facts=narrativeFacts(story,f.wallet);assert(eligibleForbidden(facts),JSON.stringify(facts));
const locked=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(story,f.wallet)),north=locked.rooms.find(r=>r.id==="biblioteca_central").minZ;
assert(!locked.forbidden);assert(academicBlocked(locked.id,0,north-3,locked));
const ghost={id:FORBIDDEN_GHOST,x:0,z:north+2};const ghostContext={actor:ghost,room:locked.id,type:"accept",position:{x:0,y:0,z:north+2},blocked:(x,z)=>academicBlocked(locked.id,x,z,locked)};assert(!forbiddenAction(undefined,{...facts,dissipatioDone:false},ghostContext).changed);
let r=forbiddenAction(undefined,facts,ghostContext).record;
assert(r.stage===1);story.narrativeProgress={...story.narrativeProgress,forbiddenLibrary:r};assert(narrativeProgressCoherent(story.narrativeProgress,facts));
const plan=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(story,f.wallet)),layout=plan.forbidden,blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
assert(layout);assert(canAccessAcademicRoom(plan.id,FORBIDDEN_ROOM,academicStateFromSave(story,f.wallet)));assert(!canAccessAcademicRoom(plan.id,FORBIDDEN_ROOM,{...academicStateFromSave(story,f.wallet),temporaryRestrictions:[FORBIDDEN_ROOM]}));assert(!academicPlan(plan.id,{...academicStateFromSave(story,f.wallet),temporaryRestrictions:[FORBIDDEN_ROOM]}).forbidden);
for(let i=0;i<=200;i++){const z=north+2-i*.11;assert(!blocked(0,z),"blocked physical passage "+z);if(i>35)assert(forbiddenHeight(plan,0,z)<0);}
assert.equal(forbiddenHeight(plan,0,north-10),-3);assert.equal(academicLocation(plan.id,0,north-10,plan).id,FORBIDDEN_ROOM);
const oldArea=18.8*15,lowerArea=(layout.chamber.maxX-layout.chamber.minX)*(layout.chamber.maxZ-layout.chamber.minZ),upperArea=(layout.gallery.maxX-layout.gallery.minX)*(layout.gallery.maxZ-layout.gallery.minZ);
assert(lowerArea>2.8*oldArea&&upperArea>200);
// Baseline ba5ee63: 24 lower fixtures, 6 upper; each figure counts a
// physical bookcase once (not individual shelves, spines or rendered parts).
const bookcases=layout.boxes.filter(b=>b.id.includes("shelf")||b.id.includes("wallcase"));
const lowerCases=bookcases.filter(b=>b.y===layout.height),upperCases=bookcases.filter(b=>b.y===layout.upperHeight);
assert.equal(lowerCases.length,24*5);assert.equal(upperCases.length,6*5);
assert.equal(new Set(bookcases.map(b=>b.x+","+b.z+","+b.y)).size,150);
assert(lowerArea>2000&&upperArea>600);
// Collision-driven flood-fill of the actual physical level. Every case
// must have at least one player-reachable face, not simply be counted.
const cell=.25,seen=new Set(),queue=[[0,Math.round((north-10)/cell)]];
for(let i=0;i<queue.length;i++){
 const [x,z]=queue[i],k=x+","+z;if(seen.has(k)||blocked(x*cell,z*cell))continue;
 seen.add(k);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(!seen.has(nx+","+nz))queue.push([nx,nz]);}
}
const reachable=(x,z)=>seen.has(Math.round(x/cell)+","+Math.round(z/cell));
for(const b of bookcases.filter(b=>b.id.includes("dense-shelf"))){
 assert(blocked(b.x,b.z),"no shelf collision");
 assert(reachable(b.x,b.z-b.d/2-.60)||reachable(b.x,b.z+b.d/2+.60),"no reachable shelf face "+JSON.stringify(b));
}
assert(reachable(0,north-70)&&reachable(28,north-70),"rear aisles are not physically connected");
assert(canRestoreAcademicPosition(plan.id,0,north-70,academicStateFromSave(story,f.wallet)));
assert(canRestoreAcademicPosition(plan.id,28,north-70,academicStateFromSave(story,f.wallet)));

for(let i=0;i<=85;i++){const x=13.5+i*.1,z=layout.stairZ;assert(!blocked(x,z),"second-level stair blocked "+x);const y=forbiddenHeight(plan,x,z);if(i>17&&i<75)assert(y>-3&&y<layout.upperHeight);}
assert.equal(forbiddenHeight(plan,24,layout.stairZ),layout.upperHeight);assert.equal(academicLocation(plan.id,24,layout.stairZ,plan).label,"Biblioteca Proibida · galeria superior");
assert(blocked(18,layout.stairZ+4),"rail edge must not allow bypass off upper stair");
assert(canRestoreAcademicPosition(plan.id,24,layout.stairZ,academicStateFromSave(story,f.wallet)));

for(const a of Object.values(layout.anchors))assert(!blocked(a.x,a.z),a.id);
const caught=forbiddenAction(r,facts,{room:plan.id,layout,blocked,type:"caught",position:{x:0,y:-3,z:north-16},guards:[{x:-2,z:north-16,fx:1,fz:0}]});assert(caught.record.infraction===1&&caught.record.retreat);
assert(!forbiddenAction(caught.record,facts,{room:plan.id,layout,blocked,type:"lumen",actor:layout.anchors.lamp,position:{...layout.anchors.lamp,y:-3}}).changed);
r=forbiddenAction(caught.record,facts,{room:plan.id,layout,blocked,type:"retreat",position:{x:0,y:0,z:north+1}}).record;assert(!r.retreat&&r.infraction===1);
const caughtAgain=forbiddenAction(r,facts,{room:plan.id,layout,blocked,type:"caught",position:{x:0,y:-3,z:north-16},guards:[{x:-2,z:north-16,fx:1,fz:0}]}).record;assert(caughtAgain.infraction===2&&caughtAgain.retreat);assert(!forbiddenAction(caughtAgain,facts,{room:plan.id,layout,blocked,type:"retreat",position:{x:0,y:-3,z:north+1}}).changed);assert(!forbiddenAction(caughtAgain,facts,{room:plan.id,layout,blocked,type:"caught",position:{x:0,y:-3,z:north-16},guards:[{x:-2,z:north-16,fx:1,fz:0}]}).changed);
r=forbiddenAction(caughtAgain,facts,{room:plan.id,layout,blocked,type:"retreat",position:{x:0,y:0,z:north+1}}).record;assert(!r.retreat&&r.infraction===2);
function step(k,type,extra={}){const actor=layout.anchors[k];return forbiddenAction(r,facts,{room:plan.id,layout,blocked,position:{...actor,y:-3},actor,type,...extra});}
assert(!step("folio","interact").changed);r=step("lamp","lumen").record;assert.equal(r.stage,2);
const selection=createDissipatioSelection();let final;for(let round=0;round<2;round++){const s=selection.snapshot();for(const n of s.definition.nodes.filter(n=>n.glyph===s.definition.reference))final=selection.select(n.id);}
assert(!step("echo","dissipatio",{selectionReceipt:{},points:traceSample(DISSIPATIO_LIBRARY_PATTERN)}).changed);
r=step("echo","dissipatio",{selectionReceipt:final.receipt,points:traceSample(DISSIPATIO_LIBRARY_PATTERN)}).record;assert.equal(r.stage,3);
r=step("folio","interact").record;assert.equal(r.stage,4);
r=forbiddenAction(r,facts,{...ghostContext,type:"return"}).record;assert.equal(r.stage,5);assert.equal(r.infraction,2);
assert(detectedByPatrol({x:0,z:north-16},[{x:-2,z:north-16,fx:1,fz:0}],blocked));assert(!detectedByPatrol({x:4,z:north-14},[{x:4,z:north-12,fx:0,fz:-1}],blocked));
story.narrativeProgress={...story.narrativeProgress,forbiddenLibrary:r};assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,facts).forbiddenLibrary,r);const invalid=normalizeNarrativeProgress(story.narrativeProgress,{...facts,dissipatioDone:false});assert.equal(invalid.forbiddenLibrary,undefined);assert.deepEqual(invalid.guardian,story.narrativeProgress.guardian);
assert(canRestoreAcademicPosition(plan.id,0,north-10,academicStateFromSave(story,f.wallet)));
const packet={format:"Aurora.1",records:[{version:1,room:plan.id,x:0,z:north-10},story,f.wallet,null,null]};assert(validatePortableJourney(packet));
const upperPacket={format:"Aurora.1",records:[{version:1,room:plan.id,x:24,z:layout.stairZ},story,f.wallet,null,null]};assert(validatePortableJourney(upperPacket));assert.equal(forbiddenHeight(academicPlan(plan.id,academicStateFromSave(story,f.wallet)),upperPacket.records[0].x,upperPacket.records[0].z),layout.upperHeight);
const flyingCount=7;const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("lib",scene),world=mountForbiddenLibrary(scene,parent,layout,{version:1,stage:2,infraction:0,retreat:false});
const completedEcho={version:1,stage:3,infraction:0,retreat:false};
assert(world.animateEcho(final.receipt,1000,completedEcho));
world.update({x:0,z:north-12},{mode:0},1550,completedEcho);assert(world.echoes.status().remaining>0&&world.echoes.status().remaining<3);
world.update({x:0,z:north-12},{mode:0},2100,completedEcho);assert.deepEqual(world.echoes.status(),{finished:true,remaining:0,protectedMarkers:2});assert(world.guards.length===2);assert.equal(world.flyingStatus().count,7);assert(world.flyingStatus().minHeadClearance>=2.70);const flightBefore=world.flyingStatus().positions;world.update({x:24,z:layout.stairZ},{mode:0},2200,completedEcho);assert(world.flyingStatus().active>0);assert.notDeepEqual(world.flyingStatus().positions,flightBefore);world.update({x:0,z:north+28},{mode:1},2250,completedEcho);assert(!world.isSectorVisible());world.update({x:24,z:layout.stairZ},{mode:1},2300,completedEcho);assert(world.isSectorVisible());assert(scene.meshes.length<110);assert.equal(world.stackStatus().length,4);world.update({x:0,z:north-10},{mode:0},2325,completedEcho);assert(world.stackStatus().some(z=>z.active===0));world.update({x:0,z:north-68},{mode:0},2350,completedEcho);assert(world.stackStatus().find(z=>z.id==="lower:rear").active>0);assert.equal(scene.lights.length,0);world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("FORBIDDEN_LIBRARY_DESCEND_3M_COLLISION_GHOST_LUMEN_DISSIPATIO_MANUSCRIPT_PATROL_PORTABLE_PASS",JSON.stringify({lowerCases:lowerCases.length,upperCases:upperCases.length,totalCases:bookcases.length,lowerArea,upperArea,totalArea:lowerArea+upperArea,upperHeight:layout.upperHeight,lowerHeight:layout.height,books:flyingCount}));
