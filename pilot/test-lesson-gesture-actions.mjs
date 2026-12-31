import {completeMagicWorkshopFixture} from "./test-magic-workshop-fixture.mjs";
import {completeRunicWorkshopFixture} from "./test-runic-workshop-fixture.mjs";
import {createDissipatioSelection} from "./src/defense-dissipatio-foundation.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {completeCreatureStudyFixture} from "./test-creature-study-fixture.mjs";
import {DEFENSE_CONTINUATION_IDS,DEFENSE_IDENTIFY,DEFENSE_CLARUS,defenseLaterSpec,defenseContinuationRequiredStep,defenseContinuationLayout,defenseContinuationView,applyDefenseContinuationAction} from "./src/defense-continuation.js";
// Test helper: replay geometric samples through the real evaluator, rather
// than granting the expected action or editing a lesson record.
import {LESSONS,applyLessonAction as actualAction,lessonRecord,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {completeVisualRhythmFixture} from "./test-visual-rhythm-fixture.mjs";
import {completeHistoryStudyFixture} from "./test-history-study-fixture.mjs";
import {completeHerbologyFixture} from "./test-herbology-practice-fixture.mjs";
import {completeAstronomyFixture} from "./test-astronomy-fixture.mjs";
import {completeTransfigurationFixture} from "./test-transfiguration-lab-fixture.mjs";
import {completePotionLabFixture} from "./test-potion-lab-fixture.mjs";
import {lessonGesture} from "./src/lesson-gesture.js";
import {DEFENSE_LESSON_ID,DEFENSE_SECTOR,DEFENSE_PATTERNS,defenseRequiredStep,defensePracticeLayout,applyDefensePracticeAction,defensePracticeView} from "./src/defense-practice.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
let fixture;
function defenseFixture(){
 if(fixture)return fixture;
 const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,inventory:[],cutsceneCompleted:true};
 let progress=emptyAcademicAccess();
 for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){
  const next=grantAcademicAccess(progress,story,{sectorId,actorId});if(!next.changed)throw Error("Cannot construct legitimate defense fixture");progress=next.progress;
 }
 const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave({...story,academicAccess:progress},wallet)),layout=defensePracticeLayout(plan);
 const isBlocked=(x,z)=>academicBlocked(DEFENSE_SECTOR,x,z,plan);
 return fixture={events:progress.events,layout,continuationLayout:defenseContinuationLayout(layout,isBlocked),isBlocked};
}
// For unit-level exhaustive curriculum fixtures only: perform each real
// authorized classroom action and the real geometric trace validator.
function completeDefensePractice(progress,required){
 const f=defenseFixture();
 while(defensePracticeView(progress).step<required){
  const actorId=defensePracticeView(progress).next,position=f.layout.actors.find(a=>a.id===actorId);
  const common={...f,actorId,position,registered:true,room:DEFENSE_SECTOR};
  let result=applyDefensePracticeAction(progress,common);
  if(result.gestureRequired)result=applyDefensePracticeAction(progress,{...common,type:"gesture",points:traceSample(result.pattern)});
  if(!result.ok||!result.changed)throw Error("Physical Defense fixture rejected: "+result.message);
  progress=result.progress;
 }
 return progress;
}

function completeDefenseContinuation(progress,id,required){
 const f=defenseFixture();
 while(defenseContinuationView(progress,id).step<required){
  const view=defenseContinuationView(progress,id),actor=f.continuationLayout.actors.find(a=>a.id===view.next);
  const common={registered:true,events:f.events,actorId:actor.id,room:DEFENSE_SECTOR,position:actor,layout:f.continuationLayout,isBlocked:f.isBlocked,spellUnlocked:true,settled:true,dissipatioSettled:true,s2Authorized:true,supervised:true,peer:{kind:"student",roomId:"sala_de_defesa",personId:"student-cassian",label:"Cassian Alvar"},yaw:actor.target?Math.atan2(actor.target.x-actor.x,actor.target.z-actor.z):0};
  let result=applyDefenseContinuationAction(progress,common);
  if(result.choices&&id!==DEFENSE_IDENTIFY)result=applyDefenseContinuationAction(progress,{...common,type:"classify",answer:defenseLaterSpec(id)?.items[view.step]?.answer??"guard"});
  if(id===DEFENSE_IDENTIFY)result=applyDefenseContinuationAction(progress,{...common,type:"classify",answer:["source","manifestation","effect"][view.step]});
  if(actor.spell)result=applyDefenseContinuationAction(progress,{...common,type:"cast",spell:actor.spell});
  if(result.gestureRequired)result=applyDefenseContinuationAction(progress,{...common,type:"gesture",points:traceSample(result.pattern)});
  if(result.dissipatioRequired){const c=createDissipatioSelection();let final;for(let r=0;r<2;r++){const s=c.snapshot();for(const n of s.definition.nodes.filter(n=>n.glyph===s.definition.reference))final=c.select(n.id);}
   result=applyDefenseContinuationAction(progress,{...common,type:result.pattern?"dissipatio-gesture":"dissipatio-select",selectionReceipt:final.receipt,points:result.pattern?traceSample(result.pattern):undefined});}
  if(result.intensityRequired){const c=createPracticeChallenge(result.station.spell),cfg=c.config;c.aimAt((cfg.aim.min+cfg.aim.max)/2);if(!c.confirmAim().ok)throw Error("Intensity aim fixture");c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);const receipt=c.releaseCharge().receipt;
   result=applyDefenseContinuationAction(progress,{...common,type:"intensity",challengeReceipt:receipt});}

  if(!result.ok||!result.changed)throw Error("Physical Defense continuation fixture rejected: "+result.message);
  progress=result.progress;
 }
 return progress;
}

export function traceSample(pattern){
 const dense=[];
 for(let i=1;i<pattern.points.length;i++){
  const a=pattern.points[i-1],b=pattern.points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.035));
  for(let j=0;j<n;j++)dense.push(a.map((v,k)=>v+(b[k]-v)*j/n));
 }
 return [...dense,pattern.points.at(-1).slice()];
}
export function applyLessonAction(progress,id,action){
 const physical=lessonPhysicalRequirement(progress,id);if(physical&&action?.type==="select")progress=physical.kind==="magic-workshop"?completeMagicWorkshopFixture(progress,id):physical.kind==="runic-workshop"?completeRunicWorkshopFixture(progress,id):physical.kind==="creature-study"?completeCreatureStudyFixture(progress,id):physical.kind==="visual-rhythm"?completeVisualRhythmFixture(progress,id):physical.kind==="history-study"?completeHistoryStudyFixture(progress,id):physical.kind==="herbology"?completeHerbologyFixture(progress,id):physical.kind==="astronomy"?completeAstronomyFixture(progress,id):physical.kind==="transfiguration"?completeTransfigurationFixture(progress,id):completePotionLabFixture(progress,id,{lateAuthorized:/^y1_pocoes_(19|2[0-8])$/.test(id)});
 const r=lessonRecord(progress,id),s=LESSONS.find(l=>l.id===id)?.stages[r?.stage];
 if(id===DEFENSE_LESSON_ID&&s?.type==="choice"&&action?.type==="select"&&action.id===s.correct&&defenseRequiredStep(r.stage)>0)progress=completeDefensePractice(progress,defenseRequiredStep(r.stage));
 if(DEFENSE_CONTINUATION_IDS.includes(id)&&s&&s.type!=="dialogue"&&action?.type==="select"&&action.id===(s.type==="choice"?s.correct:s.order[r.step])&&defenseContinuationRequiredStep(r.stage)>0)progress=completeDefenseContinuation(progress,id,defenseContinuationRequiredStep(r.stage));
 const pattern=lessonGesture(id,r?.stage,r?.step,s?.order?.[r?.step]);
 if(pattern&&action?.type==="select"&&action.id===pattern.action)return actualAction(progress,id,{type:"gesture",id:pattern.action,points:traceSample(pattern)});
 return actualAction(progress,id,action);
}
