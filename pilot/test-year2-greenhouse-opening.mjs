// Integration through genuine exam-engine records + explicit full-year fixture.
// Static world layout and canonical actor API are tested; no browser claim.
import assert from 'node:assert/strict';
import {closureYear1Fixture} from './test-year1-closure-integration.mjs';
import {year1DepartureDone,year1Report} from './src/year1-departure.js';
import {validYear2Opening,year2OpeningView,year2OpeningCoherent,year2OpeningAction,year2OpeningNote,cloneYear2Opening,YEAR2_OPENING_STEPS} from './src/year2-greenhouse-opening.js';
import {gardenActors,gardenLocation,gardenBlocked} from './src/greenhouse-garden.js';
import {academicPlan,academicBlocked,academicLocation} from './src/academic-sectors.js';
import {academicStateFromSave} from './src/academic-access.js';
import {citizenActors} from './src/school-conversations.js';
import {schoolClock,scheduledTeachingSite} from './src/school-population.js';
import {narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from './src/narrative-engine.js';
let {progress:p,facts:f,baseStory,wallet}=structuredClone(closureYear1Fixture);
assert(year1DepartureDone(p,f));assert(year2OpeningView(p,f).eligible);
const state=academicStateFromSave(baseStory,wallet),plan=academicPlan('academic-floor-2',state);
const coord=plan.actors.find(a=>a.id==='academic-info-coordenacao_academica');
assert(coord);assert.equal(academicLocation('academic-floor-2',coord.x,coord.z,plan).id,'coordenacao_academica');
const teacher=citizenActors([{person:{id:'faculty-lysandra-florent',name:'Lysandra Florent',kind:'teacher'},x:-15,z:-2.1,duty:{activity:'teaching',subject:'Herbologia'},route:{roomId:'greenhouse-1',teachingSubject:'Herbologia'}}])[0];
let schedule=null;for(let day=219;day<=225&&!schedule;day++)for(const block of [2,4,6])if(scheduledTeachingSite(teacher,'garden',schoolClock({actionDay:day,actionBlockIndex:block}),true)){schedule={day,block};break;}
assert(schedule);f={...f,actionDay:schedule.day};
assert(!year2OpeningView({...p,year1Departure:undefined},f).eligible);
assert(!year2OpeningView({...p,semesterMagicExamS2:undefined},f).eligible);
assert(!validYear2Opening({version:1,events:Array(7),approach:'compare'}));
function posFor(anchor,blocked,location){
 for(let i=0;i<24;i++){
  const ang=i*Math.PI/12,dist=Math.min(anchor.radius,1.8)*.6,x=anchor.x+Math.cos(ang)*dist,z=anchor.z+Math.sin(ang)*dist;
  if(location(x,z)!==location(anchor.x,anchor.z))continue;
  if(Array.from({length:12},(_,j)=>({x:x+(anchor.x-x)*j/11,z:z+(anchor.z-z)*j/11})).every(q=>!blocked(q.x,q.z)))return {x,y:0,z};
 }
 throw new Error('No physical approach to '+anchor.id);
}
const prior=JSON.parse(JSON.stringify(p)),change=(context,type='interact',choice=null,extra={})=>year2OpeningAction(p,f,{...context,type,choice,...extra});
let steps=0;
for(const s of YEAR2_OPENING_STEPS){
 const moving=typeof s.actor==='string',actor=moving?teacher:s.room==='garden'?gardenActors.find(a=>a.id===s.actor.id):coord;
 assert(actor);const blocked=s.room==='garden'?gardenBlocked:(x,z)=>academicBlocked(s.room,x,z,plan),location=s.room==='garden'?(x,z)=>gardenLocation(x,z).id:(x,z)=>academicLocation(s.room,x,z,plan).id;
 assert.equal(location(actor.x,actor.z),s.location);
 const position=posFor(actor,blocked,location),context={actor,room:s.room,location:location(position.x,position.z),position,blocked,confirmed:moving};
 assert.equal(change(context,'interact',null,{room:'hall'}).changed,false);
 assert.equal(change(context,'interact',null,{position:{x:99,y:0,z:99}}).changed,false);
 assert.equal(change(context,'interact',null,{blocked:()=>true}).changed,false);
 if(moving)assert.equal(change(context,'interact',null,{confirmed:false}).changed,false);
 let r=change(context);
 if(s.kind==='commit'||s.kind==='teacher'){assert.equal(r.offer,s.id);assert(!r.changed);assert(!change(context,'confirm','bad').changed);r=change(context,'confirm',s.id);}
 if(s.kind==='report'){assert(r.choices?.length===3);assert(!change(context,'choose','claim').changed);r=change(context,'choose','compare');}
 assert(r.changed,s.id+': '+r.message);p={...p,year2Opening:r.record};steps++;
 assert.equal(year2OpeningView(p,f).count,steps);assert(narrativeProgressCoherent(p,f));
 assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(p)),f).year2Opening,p.year2Opening);
 assert(!change(context).changed);
}
assert.equal(steps,7);assert(year2OpeningView(p,f).done);assert(year2OpeningNote(p,f));assert(year1DepartureDone(p,f));assert.equal(year1Report(p,f).exams,20);
assert.deepEqual(p.research,prior.research);
assert.deepEqual(p.year1Departure,prior.year1Departure);
assert(!Object.hasOwn(p.year2Opening,'seal'));assert(!Object.hasOwn(p.year2Opening,'permission'));
assert.equal(narrativeView(p,f).year2Opening.done,true);
assert(!year2OpeningCoherent(p.year2Opening,p,{...f,actionDay:218}));
assert(!cloneYear2Opening(p.year2Opening,{...p,year1Departure:undefined},f));
assert(!normalizeNarrativeProgress({...p,year1Departure:undefined},f).year2Opening);
console.log('YEAR2_GREENHOUSE_OPENING_SEVEN_REAL_LAYOUT_ANCHORS_TEACHER_SCOPE_NO_SEAL_SAVED_PASS',schedule);
