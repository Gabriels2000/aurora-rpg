import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {LESSONS,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonRecord,completedLessons} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
const canon=JSON.parse(readFileSync(new URL("./data/year1/lessons.json",import.meta.url),"utf8"));
assert.equal(canon.lessons.length,280);
// 108 baseline + 9 Música + 5 Transfiguração + 6 Criaturas + 4 Defesa + 4 Herbologia + 6 Astronomia + 4 Poções + 3 Caligrafia.
assert.equal(LESSONS.length,280);
assert(LESSONS.some(l=>l.id==="y1_pocoes_09"&&l.title==="Infusão Calmante de Lavanda Lunar")&&LESSONS.some(l=>l.id==="y1_pocoes_10"&&l.title==="Poção de Brilho Suave"));
assert(LESSONS.some(l=>l.id==="y1_pocoes_07"&&l.title==="Mistura e consistência")&&LESSONS.some(l=>l.id==="y1_pocoes_08"&&l.title==="Temperatura e tempo"));
assert(LESSONS.some(l=>l.id==="y1_pocoes_05"&&l.title==="Margarida Solar e propriedades")&&LESSONS.some(l=>l.id==="y1_pocoes_06"&&l.title==="Ordem de adição"));
for(const id of ["y1_pocoes_02","y1_transfiguracao_02","y1_historia_02","y1_herbologia_02","y1_caligrafia_runica_02","y1_astronomia_01","y1_musica_arcana_01","y1_criaturas_intro_01","y1_caligrafia_runica_03","y1_pocoes_03","y1_transfiguracao_03","y1_historia_03","y1_herbologia_03","y1_astronomia_02","y1_musica_arcana_02","y1_criaturas_intro_02","y1_caligrafia_runica_04"])assert(LESSONS.some(l=>l.id===id));
for(const lesson of LESSONS){
  const definition=canon.lessons.find(x=>x.id===lesson.id);
  assert(definition,"Unknown canonical lesson");
  assert.equal(lesson.teacher,definition.teacher);
  assert.equal(lesson.discipline,definition.discipline);
  assert.equal(lesson.title,definition.activity.topic);
  assert.deepEqual(lesson.prerequisites,definition.prerequisites);
  assert.deepEqual(lesson.stages.map(s=>s.phase),definition.activity.steps);
  for(const s of lesson.stages.filter(s=>s.type!=="dialogue")){
    assert.equal(new Set(s.options.map(o=>o.id)).size,s.options.length);
    if(s.simulation){assert.equal(s.type,"sequence");assert.equal(s.simulation.states.length,s.order.length+1);}
    if(s.board){
      assert(["potion","transform","plant"].includes(s.board.kind));
      assert.equal(s.board.states.length,s.type==="sequence"?s.order.length+1:1);
      assert(s.board.states.every(state=>typeof state==="string"&&state.length>0));
    }
    if(s.plate){assert(["lavender","symbols","community","lily","sky","lights","creature","rune"].includes(s.plate.kind));assert(s.options.every(o=>typeof o.icon==="string"&&o.icon.length));}
    if(s.type==="choice")assert(s.options.some(o=>o.id===s.correct));
    else for(const id of s.order)assert(s.options.some(o=>o.id===id));
  }
}
assert.deepEqual(new Set(LESSONS.map(l=>l.subjectId)),new Set(["magia","pocoes","transfiguracao","historia","herbologia","caligrafia_runica","astronomia","musica_arcana","criaturas_intro","defesa_mistica"]));
const oldProgress={version:1,records:{y1_magia_01:{stage:8,step:0,mistakes:1},y1_historia_01:{stage:3,step:0,mistakes:2}}};
assert(isValidLessonProgress(oldProgress));assert.deepEqual(normalizeLessonProgress(oldProgress),oldProgress);
assert.equal(completedLessons(oldProgress).length,1);
const malformed={version:1,records:{...oldProgress.records,unknown:{stage:8,step:0,mistakes:0},y1_pocoes_01:{stage:99,step:0,mistakes:0},y1_pocoes_02:{stage:8,step:0,mistakes:0}}};
assert(!isValidLessonProgress(malformed));assert.deepEqual(normalizeLessonProgress(malformed),oldProgress);
const brokenChain={version:1,records:{y1_magia_01:{stage:99,step:0,mistakes:0},y1_magia_02:{stage:8,step:0,mistakes:0},y1_historia_01:{stage:8,step:0,mistakes:0}}};
assert(!isValidLessonProgress(brokenChain));assert.deepEqual(normalizeLessonProgress(brokenChain),{version:1,records:{y1_historia_01:brokenChain.records.y1_historia_01}});

assert.equal(lessonRecord(oldProgress,"y1_pocoes_01").stage,0);
let progress=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>l.id.endsWith("_02")&&l.subjectId!=="magia")){
  assert(!applyLessonAction(progress,lesson.id,{type:"continue"}).changed);
  assert(!isValidLessonProgress({version:1,records:{[lesson.id]:{stage:8,step:0,mistakes:0}}}));
}
assert(isValidLessonProgress(progress));
assert(!applyLessonAction(progress,"unknown",{type:"continue"}).changed);
assert(!applyLessonAction(progress,"y1_magia_01",{type:"select",id:"cast"}).changed);
for(const lesson of LESSONS){
  const id=lesson.id;
  for(let stageIndex=0;stageIndex<lesson.stages.length;stageIndex++){
    const s=lesson.stages[stageIndex];
    assert.equal(lessonRecord(progress,id).stage,stageIndex);
    assert.equal(lessonRecord(progress,id).completed,false);
    if(s.type==="dialogue"){
      const action=applyLessonAction(progress,id,{type:"continue"});
      assert(action.ok);progress=action.progress;
    }else{
      assert(!applyLessonAction(progress,id,{type:"continue"}).changed,"Cannot skip exercise");
      const correct=s.type==="choice"?s.correct:s.order[0];
      const wrong=s.options.find(o=>o.id!==correct);
      if(wrong){
        const before=lessonRecord(progress,id);
        const mistake=applyLessonAction(progress,id,{type:"select",id:wrong.id});
        assert(!mistake.ok);assert(mistake.changed);assert(mistake.message.length>0);
        progress=mistake.progress;
        assert.equal(lessonRecord(progress,id).stage,before.stage);
        assert.equal(lessonRecord(progress,id).step,before.step);
        assert.equal(lessonRecord(progress,id).mistakes,before.mistakes+1);
      }
      for(const option of s.type==="choice"?[s.correct]:s.order){
        const next=applyLessonAction(progress,id,{type:"select",id:option});
        assert(next.ok);progress=next.progress;
        assert(isValidLessonProgress(progress));
        const saved=normalizeLessonProgress(JSON.parse(JSON.stringify(progress)));
        assert.deepEqual(saved,progress);
      }
    }
  }
  assert(lessonRecord(progress,id).completed);
  const repeated=applyLessonAction(progress,id,{type:"continue"});
  assert(!repeated.changed);assert(repeated.completed);assert.deepEqual(repeated.progress,progress);
}
assert.equal(completedLessons(progress).length,LESSONS.length);
assert(!isValidLessonProgress({version:1,records:{y1_magia_01:{stage:9,step:0,mistakes:0}}}));
assert(!isValidLessonProgress({version:1,records:{y1_historia_01:{stage:3,step:1,mistakes:0}}}));
assert(!isValidLessonProgress({version:1,records:{unknown:{stage:0,step:0,mistakes:0}}}));
assert.deepEqual(normalizeLessonProgress(undefined),emptyLessonProgress());
console.log("LESSON_CANON_8_STAGES_FEEDBACK_NO_SKIP_RESUME_AND_MASTERY_PASS");
