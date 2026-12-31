// Isolated legal checkpoints for each discipline; this verifies actual in-game
// teacher access and a first lesson action, not completion of the campaign.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const story=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
try{
 await p.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded,null,{timeout:90000});await waitMovementReady(p);
 const all=LESSONS.filter(l=>l.id.endsWith("_01")&&!l.prerequisites.length);
 const requested=process.env.AURORA_SUBJECTS?.split(",")??all.map(l=>l.subjectId);
 for(const lesson of all.filter(l=>requested.includes(l.subjectId))){
  await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();await openLessonCard(p,lesson.id,"tap");
  assert(await p.locator("[data-lesson-attendance=notebook]").isVisible());assert.equal(await p.locator("[data-lesson-action=continue]").count(),0);
  assert(!(await story()).lessonProgress.records[lesson.id]);
  await openPresentLesson(p,lesson.id);await tapLessonAction(p,"continue");assert.equal((await story()).lessonProgress.records[lesson.id].stage,1);
  await p.locator("#lessonDialog header button").tap();await p.reload({waitUntil:"domcontentloaded"});await openPresentLesson(p,lesson.id);
  await tapLessonAction(p,"continue");assert.equal((await story()).lessonProgress.records[lesson.id].stage,2);
  await p.locator("#lessonDialog header button").tap();await waitMovementReady(p);
  console.log("PRESENTIAL_FIRST_LESSON_NO_NOTEBOOK_ADVANCE_RELOAD",lesson.id);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("PRESENTIAL_SUBJECT_MATRIX_PASS",requested.join(","));
}finally{await browser.close();}
