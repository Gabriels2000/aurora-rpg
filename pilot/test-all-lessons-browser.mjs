import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard,revealLessonCard} from "./test-paged-ui-helpers.mjs";
import {verifiedPotionCheckpoint,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {tapIncorrectLessonAction,tapLessonAction} from "./lesson-test-actions.mjs";
// Menu-capable lessons through actual DOM gestures. Defense, Transfiguração and Poções 02 have dedicated room-space browser tests. No mastery in fixture,
// no debug advancement, no direct action calls, no delay-only readiness gates.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS,isValidLessonProgress,lessonRecord} from "./src/lesson-engine.js";
import {waitMovementReady} from "./movement-ready.mjs";
const menuLessons=LESSONS.filter(l=>!l.id.startsWith("y1_criaturas_intro_")&&!l.id.startsWith("y1_musica_arcana_")&&!l.id.startsWith("y1_historia_")&&!l.id.startsWith("y1_herbologia_")&&!l.id.startsWith("y1_astronomia_")&&!l.id.startsWith("y1_defesa_mistica_")&&!l.id.startsWith("y1_transfiguracao_")&&(!l.id.startsWith("y1_pocoes_")||l.id==="y1_pocoes_01"));
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const useWebKit=process.env.AURORA_LESSON_ENGINE==="webkit",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await ctx.newPage(),errors=[],external=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const tap=id=>tapLessonAction(page,id);
const stage=n=>page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
async function ready(){
 await page.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraAssetStatus?.().fatal,{},{timeout:90000});
 await waitMovementReady(page);
}
async function open(id){
 await ready();await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=lessons]").tap();await page.locator("#lessonOpen").tap();
 await page.locator("#lessonDialog[open]").waitFor({state:"visible"});
 if(id)await openLessonCard(page,"#lessonDialog [data-lesson-id='"+id+"']","tap");
}
try{
 await page.addInitScript(({physical,access})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:physical}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},{physical:verifiedPotionCheckpoint(),access:potionAcademicAccess});
 await page.goto(url,{waitUntil:"domcontentloaded"});await open();
 assert.equal(await page.locator("#lessonDialog [data-lesson-id]").count(),LESSONS.length);
 assert.equal(Object.keys((await save()).lessonProgress?.records??{}).length,1);
 for(const l of LESSONS.filter(l=>l.prerequisites.length))assert(await page.locator("#lessonDialog [data-lesson-id='"+l.id+"']").isDisabled(),"prerequisite must initially block "+l.id);
 for(const [idx,l] of menuLessons.entries()){
  await openPresentLesson(page,l.id);
  let reloadVerified=false;
  const start=Date.now();
  for(const [n,s] of [...l.stages.entries()].slice(lessonRecord((await save()).lessonProgress,l.id).stage)){
   await stage(n);
   if(s.type==="dialogue"){await tap("continue");continue;}
   const ids=s.type==="choice"?[s.correct]:s.order;
   const wrong=s.options.find(o=>o.id!==ids[0]);
   if(wrong){const before=lessonRecord((await save()).lessonProgress??{version:1,records:{}},l.id);await tapIncorrectLessonAction(page,l.id,ids[0],wrong.id,before.mistakes);const after=lessonRecord((await save()).lessonProgress,l.id);assert.equal(after.stage,before.stage);assert.equal(after.step,before.step);assert(after.mistakes>before.mistakes);}
   for(const [j,id] of ids.entries()){
    await tap(id);
    if(idx===19&&ids.length>1&&j===0&&!reloadVerified){
     const before=lessonRecord((await save()).lessonProgress,l.id);assert.equal(before.step,1);
     await page.reload({waitUntil:"domcontentloaded"});await openPresentLesson(page,l.id);
     assert.equal(lessonRecord((await save()).lessonProgress,l.id).step,1);
     await stage(n);reloadVerified=true;
    }
   }
  }
  const progress=(await save()).lessonProgress;assert(isValidLessonProgress(progress));assert(lessonRecord(progress,l.id).completed,l.id+" not actually completed");
  console.log("ALL_LESSONS_REAL_UI_MASTERY",l.id,Date.now()-start);
 }
 const progress=(await save()).lessonProgress;assert.equal(Object.keys(progress.records).length,menuLessons.length);for(const l of menuLessons)assert(lessonRecord(progress,l.id).completed);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("MENU_LESSONS_REAL_TOUCH_MASTERY_AND_PERSISTENCE_PASS",useWebKit?"WebKit":"Chromium");
}finally{await browser.close();}
