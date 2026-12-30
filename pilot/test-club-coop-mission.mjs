import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {clubCoopFixture} from "./club-coop-fixture.mjs";
import {CLUB_COOP_ROUTE,CLUB_REFERENCE_STATION,CLUB_COOP_ACTORS,CLUB_COOP_INITIAL,CLUB_COOP_TARGET} from "./src/club-coop-layout.js";
import {mountSchoolPopulation,GROUND_POPULATION_ROUTES,createStudentRoster,createFacultyRoster,residentCandidates,schoolClock,validPopulationRoutes} from "./src/school-population.js";
import {GALLERY_EXTENSION_ROUTES} from "./src/gallery-expansion.js";
import {coopAction,coopDone,coopRelationship,coopPeerAtStation,COOP_MISSION} from "./src/lote8-year1-mission-coop.js";
import {mountClubCoop} from "./src/lote8-club-coop-world.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView,applyContactAction} from "./src/narrative-engine.js";
import {campaignView,campaignAction,CAMPAIGN_COUNTS} from "./src/lote8-campaign.js";
import {validatePortableJourney} from "./src/journey.js";
import {blocked} from "./src/reception.js";
const f=clubCoopFixture(),{story,wallet,position}=f,facts=narrativeFacts(story,wallet);let p=structuredClone(story.narrativeProgress);
const e=new NullEngine(),scene=new Scene(e),root=new TransformNode("test",scene),route=GALLERY_EXTENSION_ROUTES.find(x=>x.id===CLUB_COOP_ROUTE),player={x:37.6,y:0,z:-53.9},routes=[...GROUND_POPULATION_ROUTES,...GALLERY_EXTENSION_ROUTES];
assert.equal(validPopulationRoutes([route],blocked).length,1);
const candidates=residentCandidates(createStudentRoster(),createFacultyRoster(),schoolClock(story)).filter(x=>x.person.year===1);assert(candidates.length>0);
const pop=mountSchoolPopulation(scene,root,{routes,blocked,getClock:()=>story,getClubPartner:()=>p.clubCoop?.partner??null});pop.update(player,0);
const peer=pop.socialActors().find(a=>a.routeId===CLUB_COOP_ROUTE);assert(peer&&coopPeerAtStation(peer),JSON.stringify(pop.snapshot()));assert(candidates.some(c=>c.person.id===peer.personId));assert.equal(pop.snapshot().active.filter(x=>x.id===peer.personId).length,1);assert.equal(pop.snapshot().active.find(x=>x.id===peer.personId).heldProp,"book");
const meet=applyContactAction(p,facts,{type:"meet",personId:peer.personId,room:"hall"});assert(meet.changed);p=meet.progress;
const [a,b,ref]=CLUB_COOP_ACTORS;for(const target of CLUB_COOP_ACTORS)assert(!blocked(target.x,target.z));
const world=mountClubCoop(scene,root);assert.equal(world.root.getChildMeshes().length,3);assert.deepEqual(world.snapshot().angles,[...CLUB_COOP_INITIAL]);
const file=()=>({format:"Aurora.1",records:[position,{...story,narrativeProgress:p},wallet,null,null]});
let now=100;
function action(actor,type="interact",position={x:actor.x,z:actor.z,y:0},partner=peer,room="hall",collision=blocked){const r=coopAction(p.clubCoop,p,facts,{actor,type,position,peer:partner,room,busy:world.busy()},collision);if(r.changed){p={...p,clubCoop:r.record};if(r.rotate)world.apply(r.record,now);else world.snap(r.record);}return r;}
assert.equal(CAMPAIGN_COUNTS.structured,56);assert(campaignAction(undefined,story,wallet,{type:"focus",missionId:COOP_MISSION}).ok);
assert(!action(a,"check").changed);assert(!action({...peer,routeId:"wrong"},"accept",player).changed);assert(!action(peer,"accept",{x:0,z:0,y:0}).handled);
assert(action(peer,"accept",player).changed);assert(!action(peer,"accept",player).changed);
assert(!action(b,"rotate").changed);assert(!action(a,"rotate",{x:a.x,z:a.z,y:0},null).changed);
assert(!action(a,"rotate",{x:0,z:0,y:0}).handled);assert(!action(a,"rotate",{x:a.x,z:a.z,y:0},peer,"hall",()=>true).handled);
assert(!action(ref,"verify").changed);
// Wrong verification never awards a result. Physical plate rotates visibly
// through an intermediate angle, with check blocked during the transition.
assert(!action(a,"check").changed);assert(action(a,"rotate").changed);
const before=world.snapshot().rotation[0];world.update(now+150);assert.notEqual(world.snapshot().rotation[0],before);assert(world.busy());assert(!action(a,"check").changed);world.update(now+=301);
assert(action(a,"rotate").changed);world.update(now+=301);assert(action(a,"rotate").changed);world.update(now+=301);assert.equal(p.clubCoop.angles[0],CLUB_COOP_TARGET[0]);assert(action(a,"check").changed);
assert(validatePortableJourney(file()));assert.deepEqual(normalizeNarrativeProgress(p,facts),p);
// Continue second plate under the same real partner and finish at reference.
for(let i=0;i<3;i++){assert(action(b,"rotate").changed);world.update(now+=301);}
assert.equal(p.clubCoop.angles[1],CLUB_COOP_TARGET[1]);assert(action(b,"check").changed);
assert(action(ref,"verify").completed);assert(coopDone(p.clubCoop));assert(!action(ref,"verify").changed);
assert(validatePortableJourney(file()));assert(narrativeProgressCoherent(p,facts));assert.deepEqual(normalizeNarrativeProgress(p,facts),p);
const contact=narrativeView(p,facts).contacts.find(c=>c.id===peer.personId);assert.equal(contact.relationship.points,20);assert.equal(contact.relationship.memories.filter(m=>m.episode==="club-cooperation").length,1);assert.deepEqual(coopRelationship(contact,p.clubCoop),contact);
assert.equal(campaignView({...story,narrativeProgress:p},wallet).chapters[3].side[1].status,"complete");
assert.deepEqual(p.research,story.narrativeProgress.research);
const without=structuredClone(file());delete without.records[1].narrativeProgress.contacts;assert.throws(()=>validatePortableJourney(without),/incompatível/);
const wrong=structuredClone(file());wrong.records[1].narrativeProgress.clubCoop.angles[1]=3;assert.throws(()=>validatePortableJourney(wrong),/incompatível/);
const future=structuredClone(file());future.records[1].narrativeProgress.clubCoop.completedAt.day=500;assert.throws(()=>validatePortableJourney(future),/incompatível/);
const peerID=peer.personId;p=structuredClone(story.narrativeProgress);world.snap();const mentor={id:"elowen",x:0,z:-1.5,radius:2.2};
assert(action(mentor,"solo",{x:1.4,y:0,z:-1.5},null,"court",()=>false).changed);assert.equal(p.clubCoop.mode,"solo");
for(let i=0;i<3;i++){assert(action(a,"rotate",{x:a.x,z:a.z,y:0},null).changed);world.update(now+=301);}assert(action(a,"check",{x:a.x,z:a.z,y:0},null).changed);
for(let i=0;i<3;i++){assert(action(b,"rotate",{x:b.x,z:b.z,y:0},null).changed);world.update(now+=301);}assert(action(b,"check",{x:b.x,z:b.z,y:0},null).changed);assert(action(ref,"verify",{x:ref.x,z:ref.z,y:0},null).completed);assert(!narrativeView(p,facts).contacts.length);assert(validatePortableJourney(file()));
world.dispose();pop.dispose();root.dispose();scene.dispose();e.dispose();
console.log("CLUB_COOP_ACTUAL_ROSTER_ROUTE_HELD_REFERENCE_TWO_ROTATING_PLATES_SOLO_PORTABLE_MEMORY_PASS",JSON.stringify({peer:peerID,batches:3,schoolCandidates:candidates.length}));
