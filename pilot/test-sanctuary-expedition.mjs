import assert from 'node:assert/strict';
import {encountersFixture} from './year1-encounters-fixture.mjs';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from './src/narrative-engine.js';
import {EXPEDITION_STEPS,expeditionAction,validExpedition,expeditionTarget,expeditionNote,expeditionEligible,expeditionView} from './src/sanctuary-expedition.js';
import {SANCTUARY_ID,sanctuaryDef,sanctuaryBlocked,sanctuaryHeight} from './src/sanctuary-plan.js';
import {academicPlan,academicBlocked} from './src/academic-sectors.js';
import {planLote8Magic,canPresentLote8Magic} from './src/lote8-magic-intent.js';
const f=encountersFixture(),p=f.story.narrativeProgress,facts=narrativeFacts(f.story,f.wallet);
assert(expeditionEligible(p,facts));assert(!expeditionEligible(p,{...facts,clarusDone:false}));
const state={...f.story,prepared:true,permissions:['academic-floor-2'],accessEvents:facts.accessEvents};
const plan=academicPlan('academic-floor-2',state),report=plan.actors.find(a=>a.id==='academic-info-coordenacao_academica');
assert(report&&report.roomId==='coordenacao_academica');
let record,castCount=0;
for(const step of EXPEDITION_STEPS){
 const inSanctuary=step.room===SANCTUARY_ID,actor=inSanctuary?sanctuaryDef.plan.anchors[step.actor]:report;
 const blocked=inSanctuary?sanctuaryBlocked:(x,z)=>academicBlocked('academic-floor-2',x,z,plan);
 assert(actor,step.actor);
 // Try physical approach positions with actual walkability and line of sight.
 let accepted=null;
 for(let i=0;i<32&&!accepted;i++){for(const dist of [0,.25,.5,.75,1,1.2]){
   const x=actor.x+Math.cos(i*Math.PI/16)*dist,z=actor.z+Math.sin(i*Math.PI/16)*dist;
   const position={x,y:inSanctuary?sanctuaryHeight(x,z):0,z};
   const context={actor,room:step.room,position,blocked,reportAnchor:report,type:step.type==='depart'?'interact':step.type,spell:step.spell,answer:'research'};
   const r=expeditionAction(record,p,facts,context);
   if(!r.changed)continue;
   if(step.type==='cast'){
    const spellState={...f.story,registered:true,accessEvents:facts.accessEvents};
    const intent=planLote8Magic({spell:step.spell,state:spellState,kind:'sanctuary-expedition',room:step.room,origin:position,actor,authority:r,isBlocked:blocked});
    if(!intent.ok)continue;
    assert(intent.requiresCommit&&!canPresentLote8Magic(intent)&&canPresentLote8Magic(intent,{committed:true}));
    castCount++;
   }
   assert(!expeditionAction(record,p,facts,{...context,blocked:()=>true}).changed);
   if(step.type==='choose')assert(!expeditionAction(record,p,facts,{...context,answer:'assign'}).changed);
   accepted=r;break;
 }}
 assert(accepted?.changed,step.id);record=accepted.record;
 assert(validExpedition(record));const progress={...p,sanctuaryExpedition:record};
 assert(narrativeProgressCoherent(progress,facts));assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(progress)),facts).sanctuaryExpedition,record);
}
assert.equal(castCount,2);assert.equal(record.events.length,11);assert(expeditionNote(record));assert(expeditionView(record,p,facts).done);
assert(!validExpedition({version:1,events:Array(2)}));assert.equal(expeditionTarget('toString'),null);
const saved={...p,sanctuaryExpedition:record};assert(!narrativeProgressCoherent(saved,{...facts,clarusDone:false}));
const view=narrativeView(saved,facts);assert(view.sanctuaryExpedition.done);
assert(!view.yearComplete);console.log('SANCTUARY_EXPEDITION_11_PHYSICAL_ANCHORS_TWO_SPELLS_CHOICE_SAVE_REAL_GATES_PASS');
