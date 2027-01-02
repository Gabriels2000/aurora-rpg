import assert from 'node:assert/strict';
import {trailFixture} from './trail-fixture.mjs';
import {LESSONS,lessonRecord} from './src/lesson-engine.js';
import {applyLessonAction} from './test-lesson-gesture-actions.mjs';
import {FOUNDATION_LESSONS,FOUNDATION_QUESTIONS} from './src/foundation-assessment.js';
import {researchAction} from './src/research-engine.js';
import {narrativeFacts,applyCastleReviewAction,applyFoundationAssessmentAction} from './src/narrative-engine.js';
import {academicPlan,academicBlocked} from './src/academic-sectors.js';
import {academicStateFromSave} from './src/academic-access.js';
import {competencyGuideLayout,competencyGuideAction} from './src/competency-guide.js';
import {validatePortableJourney} from './src/journey.js';
export function reflectionFixture(){
 const f=trailFixture();let p=f.story.narrativeProgress,facts=narrativeFacts(f.story,f.wallet);const seal=researchAction(p.research,true,facts,{type:'cast',actor:'research-seal',spell:'clarus'});assert(seal.changed);p={...p,research:seal.research};
 for(const [actor,room,choice] of [['academic-info-altar_dos_oito_selos','academic-basement','one-open'],['elowen','court','confirmed-report']]){const r=applyCastleReviewAction(p,facts,{type:'answer',actor,room,choice});assert(r.changed);p=r.progress;}
 let lessons=f.story.lessonProgress;for(const [id] of FOUNDATION_LESSONS){if(lessonRecord(lessons,id)?.completed)continue;const l=LESSONS.find(l=>l.id===id);for(const stage of l.stages)for(const selected of stage.type==='dialogue'?['continue']:stage.type==='choice'?[stage.correct]:stage.order){const r=applyLessonAction(lessons,id,{type:stage.type==='dialogue'?'continue':'select',id:selected});assert(r.ok);lessons=r.progress;}}
 f.story={...f.story,lessonProgress:lessons,narrativeProgress:p};facts=narrativeFacts(f.story,f.wallet);assert(facts.foundationAssessmentReady);
 for(const choice of [...FOUNDATION_QUESTIONS.flatMap(q=>q.order),'foundation-report']){const r=applyFoundationAssessmentAction(p,facts,{type:'answer',actor:'academic-info-coordenacao_academica',room:'academic-floor-2',choice});assert(r.changed);p=r.progress;}
 f.story.narrativeProgress=p;const plan=academicPlan('academic-floor-2',academicStateFromSave(f.story,f.wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),layout=competencyGuideLayout(plan,blocked);
 for(const [i,a] of layout.actors.entries()){const r=competencyGuideAction(p.castleReview,facts,{type:i<4?'answer':'bind',choice:['observed','context','visible','meaning'][i],actor:a.id,room:plan.id,position:{x:a.x,y:0,z:a.z}},layout,blocked);assert(r.changed);p={...p,castleReview:r.record};}
 f.story.narrativeProgress=p;f.position={version:1,room:plan.id,x:0,z:-8.6};assert(validatePortableJourney({format:'Aurora.1',records:[f.position,f.story,f.wallet,null,null]}));return {...f,plan,layout,blocked,facts};
}
