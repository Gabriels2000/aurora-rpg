import assert from 'node:assert/strict';
import {lumifelisFixture} from './lumifelis-fixture.mjs';
import {LESSONS,lessonRecord} from './src/lesson-engine.js';
import {applyLessonAction} from './test-lesson-gesture-actions.mjs';
import {validatePortableJourney} from './src/journey.js';
export function pirilampoFixture(){const f=lumifelisFixture();let p=f.story.lessonProgress;for(const l of LESSONS.filter(l=>l.subjectId==='criaturas_intro'&&Number(l.id.slice(-2))<=8)){if(lessonRecord(p,l.id)?.completed)continue;for(const stage of l.stages)for(const id of stage.type==='dialogue'?['continue']:stage.type==='choice'?[stage.correct]:stage.order){const r=applyLessonAction(p,l.id,{type:stage.type==='dialogue'?'continue':'select',id});assert(r.ok,r.message);p=r.progress;}}
 f.story.lessonProgress=p;f.position={version:1,room:'garden',x:0,z:-39.8};assert(validatePortableJourney({format:'Aurora.1',records:[f.position,f.story,f.wallet,null,null]}));return f;}
