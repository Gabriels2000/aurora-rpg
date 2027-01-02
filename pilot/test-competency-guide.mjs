import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {trailFixture} from "./trail-fixture.mjs";
import {researchAction} from "./src/research-engine.js";
import {narrativeFacts,applyCastleReviewAction,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {competencyGuideReady,competencyGuideLayout,competencyGuideAction,competencyGuideDone,validCompetencyGuide} from "./src/competency-guide.js";
import {mountCompetencyGuide} from "./src/competency-guide-world.js";
import {validatePortableJourney} from "./src/journey.js";
import {campaignView} from "./src/lote8-campaign.js";
let {story,wallet}=trailFixture(),p=story.narrativeProgress,f=narrativeFacts(story,wallet);assert(!competencyGuideReady(p.castleReview,f));const seal=researchAction(p.research,true,f,{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed);p={...p,research:seal.research};story={...story,narrativeProgress:p};f=narrativeFacts(story,wallet);
for(const [actor,room,choice] of [["academic-info-altar_dos_oito_selos","academic-basement","one-open"],["elowen","court","confirmed-report"]]){const r=applyCastleReviewAction(p,f,{type:"answer",actor,room,choice});assert(r.changed);p=r.progress;}
story={...story,narrativeProgress:p};const initial=structuredClone(p);assert(competencyGuideReady(p.castleReview,f));assert(!competencyGuideReady(p.castleReview,{...f,clarusDone:false}));
const plan=academicPlan("academic-floor-2",academicStateFromSave(story,wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),layout=competencyGuideLayout(plan,blocked);assert(layout&&layout.actors.length===5);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("guide",scene),world=mountCompetencyGuide(scene,root,layout);assert.equal(world.status().visible.length,5);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);
const act=(a,type="interact",choice,position={x:a.x,y:0,z:a.z})=>competencyGuideAction(p.castleReview,f,{type,choice,actor:a.id,room:plan.id,position},layout,blocked);
assert(!act(layout.actors[4],"bind").changed);
for(const [i,a] of layout.actors.entries()){assert(!act(a,"interact",null,{x:0,y:0,z:0}).handled);const prompt=act(a);let r;if(i<4){assert(prompt.choices);assert(!act(a,"answer",prompt.choices.find(c=>c.id!==["observed","context","visible","meaning"][i]).id).changed);r=act(a,"answer",["observed","context","visible","meaning"][i]);}else{assert(prompt.bind);r=act(a,"bind");}assert(r.changed);p={...p,castleReview:r.record};world.refresh(r.record);assert.equal(world.status().step,i+1);assert(narrativeProgressCoherent(p,f));assert.deepEqual(normalizeNarrativeProgress(p,f),p);const next={...story,narrativeProgress:p};assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:plan.id,x:a.x,z:a.z},next,wallet,null,null]}));assert.equal(campaignView(next,wallet).chapters[10].side[1].status,i===4?"complete":"in_progress");}
assert(competencyGuideDone(p.castleReview));assert.deepEqual(p.research,initial.research);assert(!validCompetencyGuide(["bind"]));assert.deepEqual(normalizeNarrativeProgress({...p,castleReview:{...p.castleReview,guide:["bind"]}},f).castleReview,initial.castleReview);
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);engine.dispose();console.log("COMPETENCY_GUIDE_FOUR_ACTUAL_PAGES_BIND_CAUSAL_PORTABLE_NO_NEW_MASTERY_PASS");
