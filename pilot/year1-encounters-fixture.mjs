import assert from 'node:assert/strict';
import {reflectionFixture} from './reflection-fixture.mjs';
import {reflectionAction} from './src/journey-reflection.js';
import {calendarAction} from './src/lote8-calendar.js';
import {narrativeFacts} from './src/narrative-engine.js';
import {validatePortableJourney} from './src/journey.js';
export function encountersFixture(){const f=reflectionFixture();let p=f.story.narrativeProgress;
 for(const [actor,choice] of [['competency-guide-magic','safe-light'],['competency-guide-history','sources'],['competency-guide-bind','magic']]){const a=f.layout.actors.find(a=>a.id===actor);const r=reflectionAction(p.foundationAssessment,p.castleReview,f.facts,{type:'record',actor,room:'academic-floor-2',position:{x:a.x,y:0,z:a.z},choice},f.layout,f.blocked);assert(r.changed);p={...p,foundationAssessment:r.record};}
 let story={...f.story,narrativeProgress:p};for(const act of [{type:'rest',room:'residence-aurora',ownBed:true,actor:'residence-rest'},{type:'next-period'},{type:'next-period'}]){const r=calendarAction(story,f.wallet,{...act,expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex});assert(r.changed,r.message);const {actionDay,actionBlockIndex,actionMinute,calendarProgress}=r;story={...story,actionDay,actionBlockIndex,actionMinute,calendarProgress};}
 const position={version:1,room:'academic-floor-4',x:-12.15,z:-8.6};assert(validatePortableJourney({format:'Aurora.1',records:[position,story,f.wallet,null,null]}));return {story,wallet:f.wallet,position,facts:narrativeFacts(story,f.wallet)};}
