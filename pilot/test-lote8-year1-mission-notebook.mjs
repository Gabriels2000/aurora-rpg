import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NOTEBOOK_STEPS,notebookEligible,notebookView,notebookAction,notebookDone,notebookCoherent,validNotebook,traceMatches,notebookEvidence} from "./src/lote8-year1-mission-notebook.js";
import {notebookControls,notebookEvidenceFigure} from "./src/lote8-year1-mission-notebook-ui.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {emptyNarrativeProgress,narrativeFacts,narrativeView,guardianAction,applyResearchAction,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {campaignView} from "./src/lote8-campaign.js";
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
// New physical History receipts require the same real orientation event as gameplay.
const orientation=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(orientation.changed);story.academicAccess=orientation.progress;
const facts=()=>narrativeFacts(story,wallet),context={room:"court",actor:"research-medallion",position:{x:0,z:-8.2}};
const mission=()=>narrativeView(story.narrativeProgress,facts()).chapters[2].side.find(m=>m.id==="y1_ch03_notebook");
const backup=(s=story)=>({format:"Aurora.1",records:[{version:1,room:"court",x:0,z:-8.2},s,wallet,{version:1,hp:100,maxHp:100},null]});
const run=(type,extra={})=>{const r=notebookAction(story.narrativeProgress.signalNotebook,story.narrativeProgress.research,facts(),{...context,type,...extra});if(r.changed)story={...story,narrativeProgress:{...story.narrativeProgress,signalNotebook:r.record}};return r};
assert.equal(mission().status,"locked");assert(!run("interact").handled);
for(const lesson of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||l.id==="y1_historia_01")){
 for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const r=applyLessonAction(story.lessonProgress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);story={...story,lessonProgress:r.progress};
 }}
for(const [type,choice] of [["interact"],["answer","provisional"]]){const r=guardianAction(story.narrativeProgress,facts(),{actor:"portrait",type,choice});assert(r.changed);story={...story,narrativeProgress:r.progress};}
function research(actor,type,extra={}){const r=applyResearchAction(story.narrativeProgress,facts(),{actor,type,...extra});if(r.changed)story={...story,narrativeProgress:r.progress};return r;}
assert(research("elowen","interact").changed);assert(research("elowen","answer",{choice:"survey"}).changed);
assert(research("research-medallion","interact").changed);assert(research("research-medallion","cast",{spell:"lumen"}).changed);
assert(!run("interact").handled,"one rune is insufficient");
assert(research("research-medallion","cast",{spell:"clarus"}).changed);assert(notebookEligible(story.narrativeProgress.research,facts()));
assert.equal(mission().status,"available");
const irreversibleBefore=JSON.stringify({research:story.narrativeProgress.research,lessons:story.lessonProgress,wallet,clock:story.actionBlockIndex,access:story.academicAccess});
for(const bad of [{room:"hall"},{actor:"elowen"},{position:{x:100,z:-8.2}},{position:{x:NaN,z:0}}])assert(!run("interact",bad).handled);
let r=run("interact");assert(r.handled&&!r.changed&&r.exercise.kind==="shape");
assert(!run("choose",{choice:"missing"}).changed);assert(!run("choose",{choice:"turned"}).changed);
assert(run("choose",{choice:"observed"}).changed);assert.equal(mission().status,"in_progress");
assert.equal(notebookView(story.narrativeProgress.signalNotebook).completed,1);
assert.deepEqual(validatePortableJourney(backup()),backup(),"partial record persists");
const partial=JSON.parse(JSON.stringify(backup()));story=validatePortableJourney(partial).records[1];
assert.equal(run("interact").exercise.kind,"trace");
const trace=([x1,y1,x2,y2])=>Array.from({length:9},(_,i)=>({x:x1+(x2-x1)*i/8,y:y1+(y2-y1)*i/8}));
const target=run("interact").exercise.target;
assert(traceMatches(target,trace(target)));assert(traceMatches(target,trace(target).reverse()));
for(const points of [[],[{x:0,y:0}],trace(target).map((p,i)=>i===4?{x:.58,y:.58}:p),[trace(target)[0],trace(target)[0],trace(target).at(-1)],trace(target).map(p=>({x:p.x+.23,y:p.y+.23}))])assert(!traceMatches(target,points));
assert(!run("trace",{points:[{x:0,y:0}]}).changed);
assert(!run("choose",{choice:"segment-1"}).changed);
assert(run("trace",{points:trace(target)}).changed);
let pointerCount=1,touchCount=0,remainingTraceIndex=0;
while(!notebookDone(story.narrativeProgress.signalNotebook)){
 const e=run("interact").exercise;
 if(e.kind==="shape"){assert(!run("choose",{choice:"turned"}).changed);r=run("choose",{choice:"observed"});}
 else if(e.kind==="trace"){
  if(remainingTraceIndex%2){r=run("trace",{points:trace(e.target)});pointerCount++;}else{r=run("choose",{choice:"segment-"+e.completedStrokes});touchCount++;}
  remainingTraceIndex++;
 }else{assert(!run("choose",{choice:"definitive"}).changed);assert(!run("choose",{choice:"new-power"}).changed);r=run("choose",{choice:"copy-observed"});}
 assert(r.changed);assert(narrativeProgressCoherent(story.narrativeProgress,facts()));
 assert.deepEqual(validatePortableJourney(backup()),backup());
}
assert.equal(notebookView(story.narrativeProgress.signalNotebook).completed,NOTEBOOK_STEPS.length);assert.equal(pointerCount+touchCount,7);
assert(r.completed);assert.equal(mission().status,"complete");
assert(campaignView(story,wallet).chapters[2].side.some(m=>m.id==="y1_ch03_notebook"&&m.status==="complete"));
const after=JSON.stringify(backup());assert(!run("interact").changed);assert(!run("choose",{choice:"copy-observed"}).changed);assert.equal(JSON.stringify(backup()),after);
assert.equal(JSON.stringify({research:story.narrativeProgress.research,lessons:story.lessonProgress,wallet,clock:story.actionBlockIndex,access:story.academicAccess}),irreversibleBefore,"no extra rune, spell, reward, access, money or clock change");
const evidence=notebookEvidence(story.narrativeProgress.signalNotebook);
assert.deepEqual(evidence.glyphs.map(g=>g.strokes),RESEARCH_RUNES.slice(0,2).map(r=>r.strokes));
assert.equal(narrativeView(story.narrativeProgress,facts()).fieldNotes.filter(n=>n.title===evidence.title).length,1);
const validState=story.narrativeProgress;
for(const bad of [null,{version:1,completed:[]},{version:2,completed:[NOTEBOOK_STEPS[0]]},{version:1,completed:["provenance"]},{version:1,completed:[...NOTEBOOK_STEPS,"extra"]},{version:1,completed:[NOTEBOOK_STEPS[0],NOTEBOOK_STEPS[0]]},{version:1,completed:[NOTEBOOK_STEPS[0]],done:true}]){
 assert(!validNotebook(bad));
 const broken={...story,narrativeProgress:{...validState,signalNotebook:bad}};
 assert.throws(()=>validatePortableJourney(backup(broken)),/incompatível/);
 const recovered=normalizeNarrativeProgress(broken.narrativeProgress,facts());
 assert.equal(recovered.signalNotebook,undefined);assert.deepEqual(recovered.research,validState.research);assert.deepEqual(recovered.guardian,validState.guardian);
}
const missing={...validState,research:{...validState.research,runes:["ael"]}};
assert(!notebookCoherent(validState.signalNotebook,missing.research,facts()));
assert.throws(()=>validatePortableJourney(backup({...story,narrativeProgress:missing})),/incompatível/);
const legacy={...validState};delete legacy.signalNotebook;assert.deepEqual(validatePortableJourney(backup({...story,narrativeProgress:legacy})),backup({...story,narrativeProgress:legacy}));
const arrivalRecoverySource=readFileSync(new URL("./src/main.js",import.meta.url),"utf8").match(/narrativeProgressCoherent\(\{\.\.\.storySave\.narrativeProgress,([^}]+)\},narrativeFacts\(verifiedStory\(\),wallet\)\)/)?.[1]??"";
for(const key of ["contacts","ghostObservations","signalNotebook","returnTrail","houseFestival","sanctuaryExpedition"])assert(arrivalRecoverySource.split(",").includes(key+":undefined"),"arrival recovery ignores "+key);
// Actual DOM handler in a minimal node model. No browser layout claim.
class Node{constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.listeners={};this.textContent="";}append(...nodes){this.children.push(...nodes)}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,fn){this.listeners[k]=fn;}getBoundingClientRect(){return{left:0,top:0,width:100,height:100}}setPointerCapture(){}}
const doc={createElement:t=>new Node(t),createElementNS:(ns,t)=>new Node(t)};
const shape=notebookAction(undefined,validState.research,facts(),{...context,type:"interact"});let received=null;
const controls=notebookControls({result:shape,onAction:a=>received=a,doc});
const choices=controls.children.filter(c=>c.tag==="button");assert.equal(choices.length,3);assert(choices.every(c=>c.style.cssText.includes("min-height:44px")));
choices.find(c=>c.dataset.notebookChoice==="observed").listeners.click();assert.deepEqual(received,{type:"choose",choice:"observed"});
const traceResult=notebookAction({version:1,completed:[NOTEBOOK_STEPS[0]]},validState.research,facts(),{...context,type:"interact"});
const tControls=notebookControls({result:traceResult,onAction:a=>received=a,doc});
const surface=tControls.children.find(c=>c.tag==="svg");const samples=trace(traceResult.exercise.target);
const event=p=>({pointerId:1,clientX:(p.x+.36)/.72*100,clientY:(p.y+.36)/.72*100,preventDefault(){}});
surface.listeners.pointerdown(event(samples[0]));for(const p of samples.slice(1,-1))surface.listeners.pointermove(event(p));surface.listeners.pointerup(event(samples.at(-1)));
assert.equal(received.type,"trace");assert(traceMatches(traceResult.exercise.target,received.points));
const fig=notebookEvidenceFigure(evidence,doc);assert.equal(fig.dataset.notebookEvidence,"true");assert.equal(fig.children.length,3);
assert.equal(notebookEvidenceFigure({title:"other note"},doc),null);
console.log("LOTE8_C03_NOTEBOOK_REAL_AEL_LUN_GATES_SHAPE_POINTER_TOUCH_SOURCE_PORTABLE_RECOVERY_IDEMPOTENT_PASS",{steps:NOTEBOOK_STEPS.length,pointerCount,touchCount});
