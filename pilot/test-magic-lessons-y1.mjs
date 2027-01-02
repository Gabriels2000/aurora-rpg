import assert from "node:assert/strict";
import fs from "node:fs";
import {MAGIC_LESSONS_Y1} from "./src/magic-lessons-y1.js";
import {LESSONS,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress,lessonRecord,completedLessons} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
const canonical=JSON.parse(fs.readFileSync(new URL("./data/year1/lessons.json",import.meta.url)));
const ten=LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).sort((a,b)=>a.id.localeCompare(b.id));
assert.equal(ten.length,10);assert.equal(MAGIC_LESSONS_Y1.length,9);
const stages=new Set(),captions=new Set();
assert(!isValidLessonProgress({version:1,records:{y1_magia_10:{stage:8,step:0,mistakes:0}}}));
assert.deepEqual(completedLessons({version:1,records:{y1_magia_10:{stage:8,step:0,mistakes:0}}}),[]);
const unlocks=p=>completedLessons(p).some(l=>l.id==="y1_magia_10");
let progress=emptyLessonProgress();
for(const [index,lesson] of ten.entries()){
  const canon=canonical.lessons.find(l=>l.id===lesson.id);
  assert.equal(lesson.title,canon.activity.topic);assert.equal(lesson.teacher,canon.teacher);
  assert.deepEqual(lesson.prerequisites,canon.prerequisites);
  assert.deepEqual(lesson.stages.map(s=>s.phase),canon.activity.steps);
  assert(!unlocks(progress));
  if(index<9)assert.equal(applyLessonAction(progress,ten[index+1].id,{type:"continue"}).changed,false);
  for(const [stageNum,stage] of lesson.stages.entries()){
    assert.equal(lessonRecord(progress,lesson.id).stage,stageNum);
    if(stage.type==="dialogue"){
      const result=applyLessonAction(progress,lesson.id,{type:"continue"});assert(result.changed&&result.ok);progress=result.progress;
    }else{
      assert.equal(stage.type,"sequence");
      assert.equal(applyLessonAction(progress,lesson.id,{type:"continue"}).changed,false);
      if(index){
        assert(stage.order.length>=3);
        assert(!stages.has(stage.text));stages.add(stage.text);
        assert(!captions.has(stage.simulation.caption));captions.add(stage.simulation.caption);
        assert.equal(stage.simulation.states.length,stage.order.length+1);
        assert.equal(new Set(stage.simulation.states).size,stage.order.length+1);
        assert(stage.simulation.kind);
      }
      for(const [i,id] of stage.order.entries()){
        const wrong=stage.options.find(o=>o.id!==id);assert(wrong);
        const before=lessonRecord(progress,lesson.id);
        const failed=applyLessonAction(progress,lesson.id,{type:"select",id:wrong.id});
        assert(!failed.ok&&failed.changed&&failed.message.length>15);
        assert.equal(lessonRecord(failed.progress,lesson.id).stage,before.stage);
        assert.equal(lessonRecord(failed.progress,lesson.id).step,before.step);
        progress=failed.progress;
        const next=applyLessonAction(progress,lesson.id,{type:"select",id});
        assert(next.ok&&next.changed);progress=next.progress;
        assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(progress))),progress);
        if(index&&i<stage.order.length-1)assert.equal(next.message,stage.simulation.states[i+1]);
        if(index===9&&stageNum===7&&i===stage.order.length-1)assert(unlocks(progress));
        else assert(!unlocks(progress));
      }
    }
  }
  assert(lessonRecord(progress,lesson.id).completed);
}
assert.equal(stages.size,27);assert.equal(captions.size,27);
assert(unlocks(progress));
const missing={version:1,records:{...progress.records}};delete missing.records.y1_magia_09;
assert(!isValidLessonProgress(missing));assert(!unlocks(missing));assert(!unlocks(normalizeLessonProgress(missing)));
console.log("MAGIA_Y1_10_CANONICAL_MASTERY_CHAIN_27_CONTEXTUAL_EXERCISES_PORTABLE_PREREQS_PASS");
