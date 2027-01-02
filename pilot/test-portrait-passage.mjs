import assert from "node:assert/strict";
import {NullEngine,Scene,StandardMaterial,TransformNode} from "@babylonjs/core";
import {PORTRAIT_PASSAGE as p,passageActors,passageThreshold,passageSweep,portraitPassageAction,eligiblePortraitPassage,coherentPortraitPassage} from "./src/portrait-passage-state.js";
import {blocked,hallPlanWithPassage,hallLocation} from "./src/reception.js";
import {mountPortraitPassage} from "./src/portrait-passage.js";
import {validatePortableJourney} from "./src/journey.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {emptyNarrativeProgress,narrativeFacts,normalizeNarrativeProgress,narrativeProgressCoherent} from "./src/narrative-engine.js";
let lessons=emptyLessonProgress();
for(const l of LESSONS.filter(l=>["y1_magia_01","y1_historia_01"].includes(l.id))){
 for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const r=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);lessons=r.progress;
 }
}
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1},{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:lessons};
// The fixture now legitimately earns the physical History receipt. Its
// associated academic orientation must accompany the portable record.
const orientation=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(orientation.changed);story.academicAccess=orientation.progress;
const progress={...emptyNarrativeProgress(),guardian:{accepted:true,reported:true},research:{...emptyNarrativeProgress().research,consulted:true,authorized:true},fieldNotes:{version:1,catalog:true,greenhouses:[]}};
const facts=narrativeFacts(story,wallet),[portrait,trophy]=passageActors,act=(a,position=a)=>({type:"toggle",room:"hall",actor:a.id,position});
assert(narrativeProgressCoherent(progress,facts));assert(eligiblePortraitPassage(progress,facts));
for(const bad of [{...progress,guardian:{accepted:true,reported:false}},{...progress,research:{...progress.research,authorized:false}},{...progress,fieldNotes:undefined}])assert(!portraitPassageAction(bad,facts,act(portrait)).changed);
for(const key of ["registered","light","magicDone","historyDone","architectPage","guardianPage"])assert(!portraitPassageAction(progress,{...facts,[key]:false},act(portrait)).changed,key);
assert(!portraitPassageAction(progress,facts,act(trophy)).changed);
assert(!portraitPassageAction(progress,facts,act(portrait,{x:p.x,z:p.portraitZ+2.1})).changed,"sweep must be clear");
const first=portraitPassageAction(progress,facts,act(portrait));assert(first.changed&&first.progress.portraitPassage.open);
assert.deepEqual({...first.progress,portraitPassage:undefined},{...progress,portraitPassage:undefined});
assert(coherentPortraitPassage(first.progress.portraitPassage,first.progress,facts));
const closed=portraitPassageAction(first.progress,facts,act(trophy));assert(closed.changed&&!closed.progress.portraitPassage.open&&closed.progress.portraitPassage.discovered);
const reopened=portraitPassageAction(closed.progress,facts,act(portrait));assert.deepEqual(reopened.progress,first.progress);
assert.equal(hallPlanWithPassage(false,false).anchors[p.id],undefined);
assert(hallPlanWithPassage(true,false).anchors[p.id]);assert.equal(hallLocation(p.x,(p.portraitZ+p.trophyZ)/2,true).id,p.id);
for(const z of [p.portraitZ,p.trophyZ]){
 assert(blocked(p.x,z));assert(!blocked(p.x,z,true));assert(blocked(p.x+p.half+.5,z,true));assert(passageThreshold(p.x,z));
}
for(let z=portrait.z;z>=trophy.z;z-=.075)assert(!blocked(p.x,z,true),"direct physical route blocked "+z);
const pack=(x,z,narrativeProgress,otherStory={})=>({format:"Aurora.1",records:[{version:1,room:"hall",x,z},{...story,narrativeProgress,...otherStory},wallet,{version:1,hp:100,maxHp:100},null]});
assert.deepEqual(validatePortableJourney(pack(p.x,p.portraitZ,first.progress)),pack(p.x,p.portraitZ,first.progress));
assert.deepEqual(validatePortableJourney(pack(p.x,portrait.z,closed.progress)),pack(p.x,portrait.z,closed.progress));
for(const data of [pack(p.x,p.portraitZ,closed.progress),pack(p.x,p.portraitZ,progress),pack(p.x+p.half-.1,p.portraitZ,first.progress),
 pack(0,-12.1,{...first.progress,portraitPassage:{version:1,discovered:true,open:true,extra:true}}),
 pack(0,-12.1,{...first.progress,fieldNotes:undefined}),pack(0,-12.1,{...first.progress,research:{...progress.research,authorized:false}}),
 pack(0,-12.1,first.progress,{lessonProgress:undefined})])assert.throws(()=>validatePortableJourney(data),/incompatível/);
const recovered=normalizeNarrativeProgress({...first.progress,portraitPassage:{version:1,discovered:true,open:"true"}},facts);
assert.equal(recovered.portraitPassage,undefined);assert.deepEqual(recovered.guardian,progress.guardian);assert.deepEqual(recovered.research,progress.research);
const engine=new NullEngine(),scene=new Scene(engine),host=new TransformNode("test host",scene);
const wood=new StandardMaterial("wood",scene),trim=new StandardMaterial("trim",scene),painting=new StandardMaterial("paint",scene);
const mount=mountPortraitPassage(scene,host,{wood,trim,painting});assert(!mount.passable&&!mount.blocksSwing(p.x,p.portraitZ+1.5));
mount.update(0);mount.setOpen(true);assert(!mount.passable&&mount.blocksSwing(p.x,p.portraitZ+1.5));
mount.update(.2);assert(!mount.passable);mount.update(.4);mount.update(.6);assert(mount.passable&&!mount.blocksSwing(p.x,p.portraitZ+1.5));
mount.setOpen(false);assert(!mount.passable&&mount.blocksSwing(p.x,p.trophyZ-1.5));mount.update(.8);mount.update(1);mount.update(1.2);assert(!mount.passable&&!mount.blocksSwing(p.x,p.trophyZ-1.5));
assert.equal(mount.snapshot().panelMeshes,5);mount.dispose();assert.equal(host.getChildMeshes().length,0);
const instant=mountPortraitPassage(scene,host,{wood,trim,painting,initialOpen:true,reducedMotion:true});assert(instant.passable);instant.setOpen(false);assert(!instant.passable&&!instant.blocksSwing(p.x,p.trophyZ-1.5));instant.dispose();scene.dispose();engine.dispose();
console.log("PORTRAIT_PASSAGE_PERMISSION_DISCOVERY_PHYSICAL_ROUTE_SAVE_AND_PANEL_GATES_PASS");
