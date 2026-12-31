import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {calendarAction,calendarProgressValid} from "./src/lote8-calendar.js";
import {academicPopulationRoutes,mountSchoolPopulation,createStudentRoster} from "./src/school-population.js";
import {festivalWeek,festivalWindow,festivalRoutes,HOUSE_FESTIVAL_PEERS,HOUSE_FESTIVAL_SECTOR,HOUSE_FESTIVAL_ROOM,festivalOffer,festivalAction,festivalCoherent,validFestival,festivalView,festivalRelationship} from "./src/house-festival.js";
import {festivalCard,festivalChoiceControls} from "./src/house-festival-ui.js";
import {emptyNarrativeProgress,narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView,applyContactAction} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const wallet={version:1,studentCoins:8,inventory:[],cutsceneCompleted:true};
let story={version:1,playerName:"Gabriel",questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,narrativeProgress:emptyNarrativeProgress()};
let calendarChanges=0;
function advanceDay(){
 while(story.actionBlockIndex<11){const r=calendarAction(story,wallet,{type:"next-period",expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex});assert(r.ok);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,calendarProgress:r.calendarProgress};calendarChanges++;}
 const r=calendarAction(story,wallet,{type:"rest",expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,calendarProgress:r.calendarProgress};calendarChanges++;
}
while(story.actionDay<51)advanceDay();
assert.equal(festivalWeek(story.actionDay),8);assert(!festivalWindow(narrativeFacts(story,wallet)));
while(story.actionBlockIndex<5){const r=calendarAction(story,wallet,{type:"next-period",expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex});assert(r.ok);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,calendarProgress:r.calendarProgress};calendarChanges++;}
assert(calendarProgressValid(story.calendarProgress,story,wallet));assert(festivalWindow(narrativeFacts(story,wallet)));
assert(!festivalWindow({registered:true,day:50,block:5}));assert(!festivalWindow({registered:true,day:58,block:5}));assert(!festivalWindow({registered:false,day:51,block:5}));assert(!festivalWindow({registered:true,day:51,block:6}));assert(festivalWindow({registered:true,day:57,block:10}));
const p=academicPlan(HOUSE_FESTIVAL_SECTOR,academicStateFromSave(story,wallet)),blocked=(x,z)=>academicBlocked(p.id,x,z,p),routes=academicPopulationRoutes(p,blocked),festival=festivalRoutes(p,blocked);
assert.equal(festival.length,3);assert(festival.every(r=>routes.some(x=>x.id===r.id)));
const roster=createStudentRoster();for(const peer of HOUSE_FESTIVAL_PEERS){const person=roster.find(p=>p.id===peer.id);assert.equal(person.name,peer.name);assert.equal(person.house,peer.house);assert.equal(person.year,1);assert.equal(academicLocation(p.id,peer.x,peer.z,p).id,HOUSE_FESTIVAL_ROOM);}
let schedule={actionDay:50,actionBlockIndex:5,registered:true},now=0;
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("festival-test",scene);
const population=mountSchoolPopulation(scene,root,{area:"academic",routes,facultyFixture:p.props.find(f=>f.facultyCrescent),blocked,getClock:()=>schedule,includeGhost:false,includeFloatingTome:false});
const first=HOUSE_FESTIVAL_PEERS[0];population.update({x:first.x+1.45,z:first.z},now+=.1);
assert.equal(population.snapshot().routes,17);assert(!population.socialActors().some(x=>x.routeId?.startsWith("f2-festival-")),"host outside canonical week");
schedule={actionDay:51,actionBlockIndex:4,registered:true};population.update({x:first.x+1.45,z:first.z},now+=.1);assert(!population.socialActors().some(x=>x.routeId?.startsWith("f2-festival-")));
schedule={actionDay:51,actionBlockIndex:5,registered:true};
const seen=[],replies=[],stats=[];
const fakeDoc={createElement(tag){return {tag,children:[],style:{},dataset:{},append(...children){this.children.push(...children);}}}};
try{
 for(const [i,peer] of HOUSE_FESTIVAL_PEERS.entries()){
   const pos={x:peer.x,z:peer.z+1.46,y:0};for(let j=0;j<20;j++)population.update(pos,now+=.04);
   const actor=population.socialActors().find(x=>x.personId===peer.id&&x.routeId==="f2-festival-"+peer.id);
   assert(actor,"real festival representative not rendered: "+peer.id);
   assert.equal(actor.routine,"converse");assert.equal(actor.roomId,HOUSE_FESTIVAL_ROOM);assert(!blocked(actor.x,actor.z));
   const snapshot=population.snapshot();assert.equal(snapshot.routes,20);assert(snapshot.active.length<=8);assert.equal(new Set(snapshot.active.map(a=>a.id)).size,snapshot.active.length);
   const current=population.engageCitizen(peer.id,pos);assert(current,"actual actor unreachable");
   const facts=narrativeFacts(story,wallet),ctx={actor:current,room:HOUSE_FESTIVAL_SECTOR,position:pos,blocked};
   assert.equal(festivalOffer(story.narrativeProgress.houseFestival,facts,story.narrativeProgress.contacts,ctx),null,"unmet contact");
   const met=applyContactAction(story.narrativeProgress,facts,{type:"meet",personId:peer.id,room:HOUSE_FESTIVAL_SECTOR});assert(met.changed);story={...story,narrativeProgress:met.progress};
   const contacts=story.narrativeProgress.contacts,record=story.narrativeProgress.houseFestival;
   const offer=festivalOffer(record,facts,contacts,ctx);assert.equal(offer.personId,peer.id);assert.equal(offer.choices.length,3);
   for(const bad of [{...ctx,position:{x:0,z:5.9,y:0}},{...ctx,room:"hall"},{...ctx,actor:{...ctx.actor,routeId:"f2-banquet-east"}},{...ctx,actor:{...ctx.actor,id:"fake"}},{...ctx,blocked:()=>true}])assert.equal(festivalOffer(record,facts,contacts,bad),null);
   assert(!festivalAction(record,facts,contacts,{...ctx,choice:"free-spell"}).changed);
   assert(!festivalAction(record,facts,contacts,{...ctx,choice:"later"}).changed);
   assert(!festivalAction(record,{...facts,actionDay:58},contacts,{...ctx,choice:"cooperate"}).changed);
   let selected=null;const controls=festivalChoiceControls(fakeDoc,offer,id=>{selected=id;});assert.equal(controls.children.length,4);
   controls.children[i===1?2:1].onclick();assert.equal(selected,i===1?"rivalry":"cooperate");
   const action=festivalAction(record,facts,contacts,{...ctx,choice:selected});assert(action.changed);story={...story,narrativeProgress:{...story.narrativeProgress,houseFestival:action.record}};
   assert(narrativeProgressCoherent(story.narrativeProgress,narrativeFacts(story,wallet)));assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(story.narrativeProgress)),narrativeFacts(story,wallet)).houseFestival,action.record);
   assert(!festivalAction(action.record,facts,contacts,{...ctx,choice:selected}).changed);
   const view=narrativeView(story.narrativeProgress,narrativeFacts(story,wallet)).contacts.find(x=>x.id===peer.id);assert.equal(view.relationship.rivalry,i===1?1:0);assert.equal(view.relationship.points,i===1?0:10);assert.equal(view.relationship.memories.at(-1).episode,"festival-das-casas");assert.deepEqual(festivalRelationship(view,action.record),view);
   seen.push(peer.id);replies.push(action.message);stats.push({id:peer.id,drawBatches:snapshot.batches,active:snapshot.active.length});population.releaseCitizen();
 }
 const r=story.narrativeProgress.houseFestival,view=festivalView(r,narrativeFacts(story,wallet));
 assert.equal(view.completed,3);assert(view.peers.every(x=>x.participated));assert(validFestival(r));assert(festivalCoherent(r,narrativeFacts(story,wallet),story.narrativeProgress.contacts));
 assert.deepEqual(narrativeFacts(story,wallet).completedLessonIds,[],"no free mastery");
 const card=festivalCard(fakeDoc,view);assert.equal(card.children[2].children.length,3);assert(card.children[2].children.every(li=>li.textContent.startsWith("✓")));
 const backup={format:"Aurora.1",records:[{version:1,room:HOUSE_FESTIVAL_SECTOR,x:0,z:5.9},story,wallet,null,null]};
 assert.deepEqual(validatePortableJourney(backup),backup);
 for(const mod of [r=>r.entries[0].day=50,r=>r.entries[0].choice="reward",r=>r.entries[1].personId=r.entries[0].personId,r=>r.entries[0].block=4]){
  const copy=structuredClone(backup);mod(copy.records[1].narrativeProgress.houseFestival);assert.throws(()=>validatePortableJourney(copy));
 }
 const bad=structuredClone(backup);delete bad.records[1].narrativeProgress.contacts;assert.throws(()=>validatePortableJourney(bad));
 while(story.actionDay<58)advanceDay();
 assert(!festivalWindow(narrativeFacts(story,wallet)));assert(festivalCoherent(story.narrativeProgress.houseFestival,narrativeFacts(story,wallet),story.narrativeProgress.contacts));
 schedule={actionDay:58,actionBlockIndex:5,registered:true};population.update({x:first.x,z:first.z},now+=.1);
 assert.equal(population.snapshot().routes,17);assert(!population.socialActors().some(x=>x.routeId?.startsWith("f2-festival-")),"festival identity leaked after closing");
 assert.equal(narrativeView(story.narrativeProgress,narrativeFacts(story,wallet)).contacts.filter(x=>x.relationship.memories.some(m=>m.episode==="festival-das-casas")).length,3);
 console.log("HOUSE_FESTIVAL_CANON_WEEK_THREE_REAL_NPCS_CHOICES_RELATIONSHIP_PORTABLE_HARNESS_PASS",JSON.stringify({seen,replies,stats,calendarChanges,completed:3,lessons:0}));
}finally{population.dispose();root.dispose();scene.dispose();engine.dispose();}
