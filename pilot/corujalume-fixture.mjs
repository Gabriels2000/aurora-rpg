import assert from 'node:assert/strict';
import {lumifelisFixture} from './lumifelis-fixture.mjs';
import {LESSONS} from './src/lesson-engine.js';
import {applyLessonAction} from './test-lesson-gesture-actions.mjs';
import {validatePortableJourney} from './src/journey.js';
export function corujalumeFixture(){const f=lumifelisFixture();let p=f.story.lessonProgress;const l=LESSONS.find(l=>l.id==='y1_criaturas_intro_05');for(const stage of l.stages)for(const id of stage.type==='dialogue'?['continue']:stage.type==='choice'?[stage.correct]:stage.order){const r=applyLessonAction(p,l.id,{type:stage.type==='dialogue'?'continue':'select',id});assert(r.ok);p=r.progress;}f.story.lessonProgress=p;f.position={version:1,room:'messenger-tower',x:-7,z:7};assert(validatePortableJourney({format:'Aurora.1',records:[f.position,f.story,f.wallet,null,null]}));return f;}
