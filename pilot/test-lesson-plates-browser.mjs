import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {revealGrimoireText} from "./test-paged-ui-helpers.mjs";
import {transfigurationAcademicAccess} from "./test-transfiguration-lab-fixture.mjs";
import {astronomyAcademicAccess} from "./test-astronomy-fixture.mjs";
import {potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import assert from "node:assert/strict";import {chromium,webkit} from "playwright";
import {LESSONS,emptyLessonProgress,lessonRecord} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {Y1_PLATE_LESSONS} from "./src/lessons-year1-plates.js";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const useWebKit=process.env.AURORA_LESSON_ENGINE==="webkit",executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const newIds=new Set(Y1_PLATE_LESSONS.map(l=>l.id));
let prior=emptyLessonProgress();for(const l of LESSONS.filter(l=>!newIds.has(l.id)&&!l.id.startsWith("y1_defesa_mistica_")&&!["y1_pocoes_05","y1_pocoes_06","y1_pocoes_07","y1_pocoes_08","y1_pocoes_09","y1_pocoes_10"].includes(l.id))){if(l.prerequisites.some(id=>!lessonRecord(prior,id)?.completed))continue;for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(prior,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);prior=r.progress;}}
const errors=[];
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const ready=async p=>p.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraDebug.paused,{},{timeout:90000});
const snapshot=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const tap=(p,id)=>tapLessonAction(p,id);
const open=openPresentLesson;
try{
 const p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(({prior,access})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:prior,academicAccess:access}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},{prior,access:astronomyAcademicAccess(transfigurationAcademicAccess(potionAcademicAccess))});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p);
 await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();
 assert.equal(await p.locator("[data-lesson-id]").count(),LESSONS.length);
 await p.locator("#lessonSubjectFilter").selectOption("astronomia");assert.equal(await p.locator("[data-lesson-id]").count(),LESSONS.filter(l=>l.subjectId==="astronomia").length);
 await p.locator("#lessonStateFilter").selectOption("available");assert.equal(await p.locator("[data-lesson-id]").count(),1);
 await p.locator("#lessonSearch").fill("isOlde");assert.equal(await p.locator("[data-lesson-id]").count(),1);
 await p.locator("#lessonSearch").fill("sem resultado");assert.equal(await p.locator("[data-lesson-id]").count(),0);
 await p.locator("#lessonSearch").fill("");await p.locator("#lessonSubjectFilter").selectOption("all");await p.locator("#lessonStateFilter").selectOption("all");
 await p.locator("#lessonDialog .lesson-close").first().tap();await p.locator("#todayClose").tap();
 console.log("LESSON_SUBJECT_STATUS_AND_ACCENT_INSENSITIVE_SEARCH_PASS");
 for(const l of Y1_PLATE_LESSONS){
  await open(p,l.id);
  for(const [n,s] of l.stages.entries()){
   await p.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
   if(n===7&&l.id==="y1_astronomia_03"){assert(await p.locator("[data-physical-requirement=astronomy]").isVisible());break;}
   if(n===7&&l.id==="y1_herbologia_04"){assert(await p.locator("[data-physical-requirement=herbology]").isVisible());break;}
   if(n===7&&l.id==="y1_criaturas_intro_03"){assert(await p.locator("[data-physical-requirement=creature-study]").isVisible());break;}
   if(n===7&&l.id==="y1_musica_arcana_03"){assert(await p.locator("[data-physical-requirement=visual-rhythm]").isVisible());break;}
   if(n===7&&["y1_transfiguracao_04","y1_pocoes_04"].includes(l.id)){assert(await p.locator(l.id==="y1_pocoes_04"?"[data-physical-requirement=potion]":"[data-physical-requirement=transfiguration]").isVisible());break;}
   if(s.type==="dialogue"){await tap(p,"continue");continue;}
   const plate=p.locator('.lesson-plate[data-plate-kind="'+s.plate.kind+'"]');
   assert(await plate.locator("svg.lesson-plate-svg").isVisible());assert.equal(await p.locator(".lesson-choice[data-visual=true] .lesson-option-art").count(),s.options.length);
   const ids=s.type==="choice"?[s.correct]:s.order,wrong=s.options.find(o=>o.id!==ids[0]);
   await tap(p,wrong.id);assert.equal(await plate.getAttribute("data-step"),"0");assert.equal(await p.locator("#lessonFeedback").getAttribute("data-tone"),"blocked");
   for(const [i,id] of ids.entries()){
    await tap(p,id);
    if(l.id==="y1_musica_arcana_03"&&n===4&&i===0){
     assert.equal((await snapshot(p)).lessonProgress.records[l.id].step,1);
     await p.reload({waitUntil:"domcontentloaded"});await open(p,l.id);assert.equal(await p.locator(".lesson-plate").getAttribute("data-step"),"1");
     await p.setViewportSize({width:320,height:568});assert(await p.locator(".lesson-plate-svg").isVisible());
     assert(await p.evaluate(()=>document.querySelector("#lessonDialog").scrollWidth<=document.querySelector("#lessonDialog").clientWidth+2));
     await p.setViewportSize({width:844,height:390});assert(await p.locator(".lesson-plate-svg").isVisible());await p.setViewportSize({width:390,height:844});
    }
   }
  }
  if(["y1_transfiguracao_04","y1_pocoes_04","y1_musica_arcana_03","y1_herbologia_04","y1_criaturas_intro_03","y1_astronomia_03"].includes(l.id)){assert.equal((await snapshot(p)).lessonProgress.records[l.id].stage,7);continue;}
  assert.equal((await snapshot(p)).lessonProgress.records[l.id].stage,8);assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));console.log("YEAR1_REAL_VISUAL_LESSON_MASTERY_PASS",l.id);
 }
 assert.equal(Object.keys((await snapshot(p)).lessonProgress.records).length,Object.keys(prior.records).length+Y1_PLATE_LESSONS.length);
 await p.locator("#lessonDialog .lesson-close").first().tap();await p.locator("#compass").tap();
 await p.locator('[data-grim-tab="lessons"]').tap();await p.locator(".grim-search-input").fill("Thal: terra");assert((await revealGrimoireText(p,"Thal: terra")).includes("Thal: terra"));await p.locator("#bookClose").tap();
 assert.deepEqual(errors,[]);console.log("YEAR1_MENU_LESSONS_REAL_PLATES_WRONG_ANSWER_RESUME_MOBILE_PASS",useWebKit?"WebKit":"Chromium");
}finally{await browser.close();}
