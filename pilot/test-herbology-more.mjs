import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {LESSONS,emptyLessonProgress,applyLessonAction,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {herbologyStory,herbologyAccess,herbologyLab} from "./test-herbology-practice-fixture.mjs";
import {HERBOLOGY_SPECIES} from "./src/herbology-more-lessons.js";
import {HERBOLOGY_ACTORS as A,herbologyPracticeView,herbologyActors,applyHerbologyAction} from "./src/herbology-practice.js";
import {makeGreenhouseGarden,greenhousePlanters,gardenBlocked} from "./src/greenhouse-garden.js";
import {greenhouseFixtureArt} from "./src/lote8-greenhouse-model-art.js";
import {validatePortableJourney} from "./src/journey.js";
let p=emptyLessonProgress();
const all=LESSONS.filter(l=>l.subjectId==="herbologia").sort((a,b)=>a.id.localeCompare(b.id));
for(const l of all.slice(0,4))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=fixtureAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);p=r.progress;}
let i=0;
for(const l of all.slice(4,8)){
 for(const st of l.stages.slice(0,7))for(const id of st.type==="dialogue"?["continue"]:st.type==="sequence"?st.order:[st.correct]){const r=applyLessonAction(p,l.id,{type:st.type==="dialogue"?"continue":"select",id});assert(r.ok);p=r.progress;}
 const spec=HERBOLOGY_SPECIES[i++],route=[A[spec.key+"Full"],A[spec.key+"Partial"],A[spec.key+"Record"]];
 assert.deepEqual(herbologyActors(herbologyLab,p).map(a=>a.id),route);
 const act=(id,extra={})=>{const actor=herbologyLab.actors.find(a=>a.id===id);return applyHerbologyAction(p,{registered:true,events:herbologyAccess.events,actorId:id,room:"garden",position:actor,layout:herbologyLab,isBlocked:gardenBlocked,...extra});};
 assert(!act(route[0],{events:[]}).changed);const wrong=act(route[1]);assert(wrong.changed&&!wrong.ok);p=wrong.progress;
 assert(!applyLessonAction(p,l.id,{type:"select",id:l.stages[7].correct}).changed);
 for(const id of route){if(id===route[2]){assert.equal(act(id).choices.length,3);const bad=act(id,{type:"submit",answer:"infer"});assert(!bad.ok);p=bad.progress;}
  const r=act(id,id===route[2]?{type:"submit",answer:"compare"}:{});assert(r.ok&&r.changed,r.message);p=normalizeLessonProgress(JSON.parse(JSON.stringify(r.progress)));}
 assert(!lessonPhysicalRequirement(p,l.id));p=applyLessonAction(p,l.id,{type:"select",id:l.stages[7].correct}).progress;
}
assert.deepEqual(p.herbologyPractice.steps,[6,5,4,4,3,3,3,3]);
const school={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:p};delete school.prepared;const packet={format:"Aurora.1",records:[{version:1,room:"garden",x:0,z:-2.1},school,{version:1,studentCoins:0,inventory:[],cutsceneCompleted:true},null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);
const art=greenhousePlanters.filter(p=>Math.abs(p.x-p.side*2.65)<.001).map(p=>greenhouseFixtureArt(p).filter(x=>Math.abs(x.x-(p.x-p.side*.62))<.05&&x.y>=1));assert.equal(art.length,4);assert(art.every(a=>a.length>=2));assert.equal(new Set(art.map(a=>JSON.stringify(a.map(({kind,mat,w,h,d})=>[kind,mat,w,h,d])))).size,4);
const engine=new NullEngine(),scene=new Scene(engine),g=makeGreenhouseGarden(scene),meshes=g.root.getChildMeshes(false);assert(meshes.length<=12&&meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)<40000);assert.equal(scene.lights.length,0);g.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("HERBOLOGY_05_08_FOUR_DISTINCT_PHYSICAL_SPECIMEN_RELIEFS_WRONG_RECORDS_SAVE_GARDEN_BUDGET_PASS");
