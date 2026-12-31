import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {RUNIC_LESSON_IDS} from "./src/runic-continuation-lessons.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-runes";
await mkdir(out,{recursive:true});let progress=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="caligrafia_runica"&&Number(l.id.split("_").at(-1))<=5))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(progress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:progress},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],done=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
await p.addInitScript(({base,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(base));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{base,wallet});
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function ready(){await p.waitForFunction(()=>["hall","academic-floor-7"].includes(window.__auroraDebug?.room)&&window.__auroraAssetStatus?.().protagonistLoaded,{},{timeout:90000});await waitMovementReady(p);}
async function open(id){await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();await openLessonCard(p,'[data-lesson-id="'+id+'"]',"tap");}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 for(const id of RUNIC_LESSON_IDS){await openPresentLesson(p,id);const l=LESSONS.find(l=>l.id===id);
  for(const [i,s] of l.stages.entries())for(const action of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){
    if(i===3&&action==="trace-0"){
      const card=p.locator(".gesture-card"),key=await card.getAttribute("data-gesture"),pattern=GESTURE_PATTERNS[key];assert(pattern);
      const before=(await save()).lessonProgress.records[id];await drawGesture(p,card.locator(".gesture-board"),traceSample(pattern).reverse());await card.locator("button[data-lesson-action]").tap();await p.waitForFunction(({id,m})=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records[id].mistakes===m+1,{id,m:before.mistakes},{timeout:15000});assert.equal((await save()).lessonProgress.records[id].step,before.step);
    }
    await tapLessonAction(p,action);
  }
  assert.equal((await save()).lessonProgress.records[id].stage,8);done.push(id);await p.locator("#lessonDialog header button").tap();if(await p.locator("#todayClose").isVisible())await p.locator("#todayClose").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).lessonProgress.records[id].stage,8);console.log("ACTUAL_RUNE_TOUCH_PASS",id);
 }
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(file));assert(RUNIC_LESSON_IDS.every(id=>file.records[1].lessonProgress.records[id].stage===8));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("SIX_REAL_RUNIC_TOUCH_TRACES_WRONG_DIRECTION_RELOAD_EXPORT_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify({done,errors,external},null,2));await browser.close();}
