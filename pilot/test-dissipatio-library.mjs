import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {trailFixture} from "./trail-fixture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {narrativeFacts,normalizeNarrativeProgress,narrativeProgressCoherent} from "./src/narrative-engine.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {createDissipatioSelection} from "./src/defense-dissipatio-foundation.js";
import {DISSIPATIO_LIBRARY_SECTOR,DISSIPATIO_LIBRARY_ACTOR,DISSIPATIO_LIBRARY_PATTERN,dissipatioLibraryLayout,dissipatioLibraryAction,mountDissipatioLibrary} from "./src/dissipatio-ambient.js";
import {validatePortableJourney} from "./src/journey.js";
const f=trailFixture(),story=structuredClone(f.story);
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=14))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=fixtureAction(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
const facts=narrativeFacts(story,f.wallet);assert(facts.dissipatioDone);
const plan=academicPlan(DISSIPATIO_LIBRARY_SECTOR,academicStateFromSave(story,f.wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),layout=dissipatioLibraryLayout(plan,blocked);
assert(layout&&!blocked(layout.actor.x,layout.actor.z));assert.equal(academicLocation(plan.id,layout.actor.x,layout.actor.z,plan).id,"biblioteca_central");
const ctx={layout,actorId:DISSIPATIO_LIBRARY_ACTOR,position:layout.actor,room:plan.id,blocked};
assert(!dissipatioLibraryAction(undefined,{...facts,dissipatioDone:false},ctx).challengeRequired);assert(!dissipatioLibraryAction(undefined,facts,{...ctx,position:{x:0,z:0}}).changed);
assert(dissipatioLibraryAction(undefined,facts,ctx).challengeRequired);
const c=createDissipatioSelection();let final;for(let round=0;round<2;round++){const s=c.snapshot();for(const n of s.definition.nodes.filter(n=>n.glyph===s.definition.reference))final=c.select(n.id);}
const points=traceSample(DISSIPATIO_LIBRARY_PATTERN);assert(!dissipatioLibraryAction(undefined,facts,{...ctx,type:"apply",selectionReceipt:{},points}).changed);assert(!dissipatioLibraryAction(undefined,facts,{...ctx,type:"apply",selectionReceipt:final.receipt,points:[...points].reverse()}).changed);
const r=dissipatioLibraryAction(undefined,facts,{...ctx,type:"apply",selectionReceipt:final.receipt,points});assert(r.ok&&r.changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("lib",scene),world=mountDissipatioLibrary(scene,parent,layout,undefined);assert(world.animate(r.receipt,1000));world.update(1550);assert(world.status().remaining>0&&world.status().remaining<3);world.update(2100);assert.deepEqual(world.status(),{finished:true,remaining:0,protectedMarkers:2});world.dispose();const restored=mountDissipatioLibrary(scene,parent,layout,r.record);assert.deepEqual(restored.status(),{finished:true,remaining:0,protectedMarkers:2});restored.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
story.narrativeProgress={...story.narrativeProgress,dissipatioLibrary:r.record};assert(narrativeProgressCoherent(story.narrativeProgress,facts));assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,facts).dissipatioLibrary,r.record);assert(!dissipatioLibraryAction(r.record,facts,ctx).changed);
const packet={format:"Aurora.1",records:[{version:1,room:plan.id,x:layout.actor.x,z:layout.actor.z},story,f.wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
console.log("DISSIPATIO_LIBRARY_REAL_AUTHORIZED_TARGET_SELECTION_TRACE_PROTECTED_MARKERS_PORTABLE_PASS");
