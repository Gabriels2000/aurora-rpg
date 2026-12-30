import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {runeCorrectionFixture} from "./rune-correction-fixture.mjs";
import {CORRECTION_MISSION,CORRECTION_SECTOR,CORRECTION_TEACHER,CORRECTION_STROKES,CORRECTION_FEEDBACK_TEXT,correctionLayout,correctionAction,validCorrection,correctionDone,correctionEligible,correctionTeacherReady} from "./src/lote8-year1-mission-rune-correction.js";
import {mountRuneCorrection} from "./src/lote8-rune-correction-world.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicPopulationRoutes,mountSchoolPopulation,schoolClock} from "./src/school-population.js";
import {visualRhythmLayout} from "./src/visual-rhythm-practice.js";
import {researchAction} from "./src/research-engine.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView,applyContactAction} from "./src/narrative-engine.js";
import {campaignView,campaignAction,CAMPAIGN_COUNTS} from "./src/lote8-campaign.js";
import {validatePortableJourney} from "./src/journey.js";
import {clearGuideSegment} from "./src/mission-guidance.js";
const f=runeCorrectionFixture(),{story,wallet,position}=f,p=story.narrativeProgress,facts=narrativeFacts(story,wallet),plan=academicPlan(CORRECTION_SECTOR,f.state),blocked=(x,z)=>academicBlocked(CORRECTION_SECTOR,x,z,plan),layout=correctionLayout(plan,blocked),[example,note,practice,reference]=layout.actors;
assert.equal(CAMPAIGN_COUNTS.structured,51);assert(correctionEligible(p,facts));assert(!correctionEligible({...p,runicReview:undefined},facts));assert(!correctionEligible(p,{...facts,runicProtectionDone:false}));assert.equal(story.actionBlockIndex,12);
for(const a of layout.actors){assert(!blocked(a.x,a.z));assert.equal(academicLocation(CORRECTION_SECTOR,a.x,a.z,plan).id,"atelie_de_runas_e_artes");}
const music=visualRhythmLayout(plan);assert(music.desk!==layout.example&&music.desk!==layout.practice);assert(music.actors.every(a=>layout.actors.every(b=>Math.hypot(a.x-b.x,a.z-b.z)>2)));
function around(a,b){return [a,{x:-10,z:a.z},{x:-10,z:b.z},b];}
for(const pair of [[example,note],[note,practice],[practice,reference]]){const path=around(...pair);assert(path.slice(1).every((a,i)=>clearGuideSegment(path[i],a,blocked)));}
const e=new NullEngine(),scene=new Scene(e),parent=new TransformNode("test",scene),world=mountRuneCorrection(scene,parent,layout);assert.equal(world.status().meshes,8);assert.equal(world.status().visibleStrokes,0);assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);
const pointsFor=([x1,y1,x2,y2])=>Array.from({length:9},(_,i)=>({x:x1+(x2-x1)*i/8,y:y1+(y2-y1)*i/8}));
const act=(record,actor,type="interact",points=null,position={x:actor.x,z:actor.z,y:0},room=CORRECTION_SECTOR,collision=blocked,q=p,ff=facts)=>correctionAction(record,q,ff,{type,actor,position,room,points},layout,collision);
const focus=campaignAction(undefined,story,wallet,{type:"focus",missionId:CORRECTION_MISSION});assert(focus.ok);
assert(!act(undefined,note).changed);assert(!act(undefined,practice,"trace",pointsFor(CORRECTION_STROKES[0])).changed);assert(!act(undefined,reference,"verify-reference").changed);assert(!act(undefined,example,"interact",null,{...example,y:4}).handled);assert(!act(undefined,example,"interact",null,{...example,y:0},"court").handled);assert(!act(undefined,example,"interact",null,{...example,y:0},CORRECTION_SECTOR,()=>true).handled);
let r=act(undefined,example);assert(r.changed);const states=[r.record];assert(!act(r.record,practice,"trace",pointsFor(CORRECTION_STROKES[0])).changed);
r=act(r.record,note);assert(r.changed&&r.message.includes(CORRECTION_FEEDBACK_TEXT));assert.deepEqual(r.record.feedback,{kind:"reference"});states.push(r.record);
assert(act(r.record,practice).exercise);assert(!act(r.record,practice,"trace",pointsFor(CORRECTION_STROKES[2])).changed);
for(let i=0;i<3;i++){r=act(r.record,practice,"trace",pointsFor(CORRECTION_STROKES[i]));assert(r.changed);world.refresh(r.record);assert.equal(world.status().visibleStrokes,i+1);if(i<2)assert(!act(r.record,reference,"verify-reference").changed);}
states.push(r.record);r=act(r.record,reference,"verify-reference");assert(r.completed&&correctionDone(r.record));states.push(r.record);assert(!act(r.record,reference,"verify-reference").changed);
for(let i=0;i<states.length;i++){const q={...p,runeCorrection:states[i]},next={...story,narrativeProgress:q},file={format:"Aurora.1",records:[position,next,wallet,null,null]};assert(narrativeProgressCoherent(q,facts));assert.deepEqual(normalizeNarrativeProgress(q,facts).runeCorrection,states[i]);assert(validatePortableJourney(file));const v=campaignView(next,wallet,focus.record).chapters[6].side[0];assert.equal(v.status,i===3?"complete":"in_progress");assert.equal(v.checklist.filter(x=>x.done).length,i+1);assert.equal(narrativeView(q,facts).fieldNotes.filter(n=>n.title.startsWith("O traçado corrigido")).length,i===3?1:0);}
assert(!validCorrection({...r.record,traces:[...r.record.traces.slice(0,2)]}));assert(!validCorrection({...r.record,traces:[pointsFor(CORRECTION_STROKES[2]),...r.record.traces.slice(1)]}));assert(!validCorrection({...r.record,feedback:null}));assert(!narrativeProgressCoherent({...p,runeCorrection:r.record,runicReview:undefined},facts));assert.throws(()=>validatePortableJourney({format:"Aurora.1",records:[position,{...story,narrativeProgress:{...p,runeCorrection:{...r.record,traces:[]}}},wallet,null,null]}));assert.deepEqual(normalizeNarrativeProgress({...p,runeCorrection:{...r.record,traces:[]}},facts),p);
// C07.5: collect the two physical study pages in order before binding.
const collect=(r,a,index,position={x:a.x,y:0,z:a.z})=>correctionAction(r,p,facts,{type:"guide-collect",actor:a,index,room:CORRECTION_SECTOR,position},layout,blocked);
let g=r.record;assert(!collect(g,reference,2).changed);assert(!collect(g,note,0,{x:0,y:0,z:0}).changed);
world.refresh(g);assert.deepEqual(world.status().visibleFolios,[true,false,false]);
const guideFocus=campaignAction(undefined,story,wallet,{type:"focus",missionId:"y1_ch07_notebook"});assert(!guideFocus.ok); // correction not yet earned in this fixture
for(const [i,a] of [note,practice,reference].entries()){
 const result=collect(g,a,i);assert(result.changed);g=result.record;world.refresh(g);assert.equal(world.status().guide,i+1);
 const q={...p,runeCorrection:g},next={...story,narrativeProgress:q};
 assert(narrativeProgressCoherent(q,facts));assert(validatePortableJourney({format:"Aurora.1",records:[position,next,wallet,null,null]}));assert.deepEqual(normalizeNarrativeProgress(q,facts).runeCorrection,g);
 assert.equal(campaignView(next,wallet).chapters[6].side[1].status,i===2?"complete":"in_progress");
 assert.equal(narrativeView(q,facts).fieldNotes.filter(x=>x.title.startsWith("O guia rúnico")).length,i===2?1:0);
}
assert.deepEqual(world.status().visibleFolios,[false,false,true]);assert(!collect(g,reference,2).changed);
assert(!validCorrection({...g,guide:["bound"]}));assert(!validCorrection({...g,verification:null}));
assert.equal(story.narrativeProgress.research.seal,false);
// Separate legal daytime route after the seal; do not alter the night route.
// Earn the seal via the canonical engine, then advance internal days only
// through the existing authorized calendar actions to the scheduled class.
const seal=researchAction(p.research,true,facts,{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed&&seal.research.seal);
let dayStory={...story,narrativeProgress:{...p,research:seal.research}};
const advance=(type)=>{const a=calendarAction(dayStory,wallet,{type,expectedDay:dayStory.actionDay,expectedPeriod:dayStory.actionBlockIndex,...(type==="rest"?{room:"residence-aurora",ownBed:true,actor:"residence-rest"}:{})});assert(a.ok&&a.changed);dayStory={...dayStory,actionDay:a.actionDay,actionBlockIndex:a.actionBlockIndex,actionMinute:0,calendarProgress:a.calendarProgress};};
advance("rest");while(dayStory.actionDay<5){while(dayStory.actionBlockIndex<11)advance("next-period");advance("rest");}while(dayStory.actionBlockIndex<4)advance("next-period");assert.equal(schoolClock(dayStory).subject,"Caligrafia Rúnica");let dayP=dayStory.narrativeProgress,dayFacts=narrativeFacts(dayStory,wallet);assert(validatePortableJourney({format:"Aurora.1",records:[position,dayStory,wallet,null,null]}));
const routes=academicPopulationRoutes(plan,blocked),scheduled=routes.find(t=>t.teachingSubject==="Caligrafia Rúnica");assert(scheduled);
const player={x:scheduled.idle.x+1.1,y:0,z:scheduled.idle.z};assert(!blocked(player.x,player.z));
const pop=mountSchoolPopulation(scene,parent,{area:"academic",routes,blocked,getClock:()=>dayStory,includeGhost:false,includeFloatingTome:false});pop.update(player,0);const teacher=pop.socialActors().find(a=>a.personId===CORRECTION_TEACHER);assert(teacher&&correctionTeacherReady(teacher,dayFacts),JSON.stringify(pop.snapshot()));
assert(!correctionTeacherReady(teacher,facts));assert(!correctionTeacherReady({...teacher,personId:"faculty-other"},dayFacts));assert.equal(pop.snapshot().active.filter(x=>x.id===CORRECTION_TEACHER).length,1);
player.x=teacher.x+1.3;player.z=teacher.z;assert(!blocked(player.x,player.z));const engaged=pop.engageCitizen(teacher.personId,player);assert(engaged&&correctionTeacherReady(engaged,dayFacts));
const met=applyContactAction(dayP,dayFacts,{type:"meet",personId:teacher.personId,room:CORRECTION_SECTOR});assert(met.changed);dayP=met.progress;dayStory={...dayStory,narrativeProgress:dayP};
const tAct=(r,type)=>act(r,engaged,type,null,player,CORRECTION_SECTOR,blocked,dayP,dayFacts);
r=act(undefined,example,"interact",null,{...example,y:0},CORRECTION_SECTOR,blocked,dayP,dayFacts);assert(r.changed);
r=tAct(r.record,"feedback");assert(r.changed&&r.record.feedback.kind==="teacher");for(let i=0;i<3;i++){r=act(r.record,practice,"trace",pointsFor(CORRECTION_STROKES[i]),{...practice,y:0},CORRECTION_SECTOR,blocked,dayP,dayFacts);assert(r.changed);}
r=tAct(r.record,"verify");assert(r.completed&&r.record.verification.kind==="teacher");const dayDone={...dayStory,narrativeProgress:{...dayP,runeCorrection:r.record}};assert(validatePortableJourney({format:"Aurora.1",records:[position,dayDone,wallet,null,null]}));
assert(!narrativeProgressCoherent({...dayP,contacts:undefined,runeCorrection:r.record},dayFacts));assert(!narrativeProgressCoherent({...dayP,runeCorrection:{...r.record,feedback:{kind:"teacher",at:{day:12,block:4}},verification:{kind:"teacher",at:{day:12,block:4}}}},dayFacts));
pop.dispose();world.dispose();parent.dispose();scene.dispose();e.dispose();
console.log("RUNE_CORRECTION_NIGHT_NOTE_FREEHAND_GEOMETRY_AND_REAL_SCHEDULED_TEACHER_CAUSAL_PORTABLE_PASS");
