// Browser checkpoint generation only. All 280 lesson records/physical practice
// are created through the existing action engines; all 20 exam records come
// from their respective action tests. This is NOT a complete physical traversal.
import assert from 'node:assert/strict';
import {closureYear1Fixture} from './test-year1-closure-integration.mjs';
import {LESSONS,emptyLessonProgress,completedLessons} from './src/lesson-engine.js';
import {applyLessonAction} from './test-lesson-gesture-actions.mjs';
import {calendarAction} from './src/lote8-calendar.js';
import {validatePortableJourney} from './src/journey.js';
import {narrativeFacts,narrativeProgressCoherent,narrativeView} from './src/narrative-engine.js';
import {year1Report,YEAR1_DEPARTURE_ANCHORS} from './src/year1-departure.js';
let cachedFullCheckpoint=null;
export function buildYear1FullCheckpoint(){
 if(cachedFullCheckpoint)return structuredClone(cachedFullCheckpoint);
 const {progress,baseStory,wallet}=structuredClone(closureYear1Fixture);
 delete progress.year1Departure;delete progress.year2Opening;
 let lessons=emptyLessonProgress();
 for(const l of LESSONS)for(const s of l.stages)for(const id of s.type==='dialogue'?['continue']:s.type==='choice'?[s.correct]:s.order){
  const a=applyLessonAction(lessons,l.id,{type:s.type==='dialogue'?'continue':'select',id});assert(a.ok&&a.changed,l.id);lessons=a.progress;
 }
 assert.equal(completedLessons(lessons).length,280);
 let story={...baseStory,lessonProgress:lessons,narrativeProgress:progress};
 delete story.prepared;
 while(story.actionDay<219){
  const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period>=11?'rest':'next-period',expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:'residence-aurora',actor:'residence-rest'});
  assert(r.ok,r.message);
  story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};
 }
 assert.equal(story.actionDay,219);
 const f=narrativeFacts(story,wallet);assert(narrativeProgressCoherent(progress,f));const report=year1Report(progress,f);
 assert.equal(report.completedLessons,280);assert.equal(report.exams,20);assert(report.ready);
 assert.equal(narrativeView(progress,f).completedChapters,11);
 const anchor=YEAR1_DEPARTURE_ANCHORS[0],position={version:1,room:anchor.room,x:anchor.x,z:anchor.z};
 const file={format:'Aurora.1',records:[position,story,wallet,{version:1,hp:100,maxHp:100},null]};
 assert.deepEqual(validatePortableJourney(structuredClone(file)),file);
 cachedFullCheckpoint=structuredClone({story,wallet,position,file});return structuredClone(cachedFullCheckpoint);
}
