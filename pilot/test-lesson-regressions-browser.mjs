import {openLessonCard} from "./test-paged-ui-helpers.mjs";
// Fast focused exercise of the real dialog, independently of the 3D renderer.
// Keep both complete browser suites in CI.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {build} from "esbuild";
import {tapIncorrectLessonAction,tapLessonAction} from "./lesson-test-actions.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
const ui=await build({entryPoints:["src/ui/lesson-ui.js"],bundle:true,format:"iife",globalName:"App",write:false});
let prior=emptyLessonProgress();
const target=LESSONS.find(l=>l.id==="y1_caligrafia_runica_06");
for(const l of LESSONS.filter(l=>l.subjectId===target.subjectId)){
 if(l.id===target.id)break;
 for(const stage of l.stages){
  const type=stage.type==="dialogue"?"continue":"select";
  for(const id of type==="continue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
   const result=applyLessonAction(prior,l.id,{type,id});assert(result.ok);prior=result.progress;
  }
 }
}
const browserType=process.env.AURORA_LESSON_ENGINE==="webkit"?webkit:chromium;
const browser=await browserType.launch({headless:true,executablePath:browserType===chromium?process.env.AURORA_CHROMIUM_PATH:undefined});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await p.route("http://lesson.local/**",route=>route.fulfill({contentType:"text/html",body:'<meta name="viewport" content="width=device-width"><section class="today-section"><div id="todayAgenda"></div></section>'}));
 await p.goto("http://lesson.local/");
 await p.addScriptTag({content:ui.outputFiles[0].text});
 await p.evaluate(prior=>{
  const saveProgress=lessonProgress=>{localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({lessonProgress}));return true;};
  saveProgress(prior);
  App.mountLessonUI({routeForLesson:lesson=>({label:lesson.discipline,start:()=>window.chosenRoute=lesson.id}),saveProgress,getProgress:()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress,available:()=>true,canOpen:()=>true,clearInput(){}});
 },prior);
 await p.locator("#lessonOpen").tap();
 await p.locator("#lessonSubjectFilter").selectOption("astronomia");
 assert.deepEqual(await p.locator("[data-lesson-id]").evaluateAll(ns=>ns.map(n=>n.dataset.lessonId).sort()),Array.from({length:8},(_,i)=>"y1_astronomia_0"+(i+1)));
 await p.locator(".lesson-route").first().tap();
 assert.equal(await p.evaluate(()=>window.chosenRoute),"y1_astronomia_01");
 assert.equal(await p.locator("#lessonDialog").isVisible(),false);
 await p.locator("#lessonOpen").tap();
 await p.locator("#lessonSubjectFilter").selectOption("all");
 await openLessonCard(p,'[data-lesson-id="'+target.id+'"]',"tap");
 const record=()=>p.evaluate(id=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records[id],target.id);
 for(const [n,s] of target.stages.entries()){
  if(s.type==="dialogue"){await tapLessonAction(p,"continue");continue;}
  assert.equal(await p.locator("#lessonDialog [data-guided=true],#lessonDialog [data-selected=true]").count(),0);
  const backgrounds=await p.locator("#lessonDialog .lesson-choice").evaluateAll(buttons=>buttons.map(b=>getComputedStyle(b).backgroundColor));
  assert(new Set(backgrounds).size<=1,"no advance colour cue on answers");
  const ids=s.type==="choice"?[s.correct]:s.order;
  const wrong=s.options.find(o=>o.id!==ids[0]);
  if(wrong){
   const before=await record();
   await tapIncorrectLessonAction(p,target.id,ids[0],wrong.id,before.mistakes);
   const after=await record();
   assert.equal(after.stage,n);assert.equal(after.step,before.step);assert.equal(after.mistakes,before.mistakes+1);
  }
  for(const id of ids)await tapLessonAction(p,id);
 }
 assert.equal((await record()).stage,8);
 console.log("ASTRONOMY_8_AND_RUNIC_06_REAL_DIALOG_PASS",browserType.name());
}finally{await browser.close();}
