import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {drawGesture,tapLessonAction} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_GESTURE_URL||"http://127.0.0.1:4173/";
let fixture=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>/^y1_magia_0[1-4]$/.test(l.id)))for(const s of lesson.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(fixture,lesson.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);fixture=r.progress;}
const browser=await chromium.launch({headless:true, ...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
// Authorized checkpoint before Magia 05, produced via canonical engine.
// All three gesture evaluations below are actual input in the game.
await page.addInitScript(lessonProgress=>{
 if(localStorage.getItem("aurora-pilot-v1"))return;
 localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
 localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress}));
 localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
},fixture);
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress);
const stage=async n=>page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
const open=async()=>{await waitMovementReady(page);await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=lessons]").tap();await page.locator("#lessonOpen").tap();await openLessonCard(page,'[data-lesson-id="y1_magia_05"]',"tap");};
const card=()=>page.locator(".gesture-card"),board=()=>card().locator(".gesture-board"),submit=()=>card().locator("button[data-lesson-action]");
const shot=process.env.AURORA_GESTURE_CAPTURE_DIR;
try{
 await page.goto(url);await open();
 for(let i=0;i<3;i++){await stage(i);await tapLessonAction(page,"continue");}
 await stage(3);for(const a of ["mark","ab","bc"])await tapLessonAction(page,a);
 assert.equal(await card().getAttribute("data-gesture"),"stairs");assert(await submit().isDisabled());
 const guided=GESTURE_PATTERNS.stairs;
 await drawGesture(page,board(),traceSample(guided).reverse());assert(await submit().isEnabled());await submit().tap();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records.y1_magia_05.mistakes===1);await stage(3);assert((await page.locator("#lessonFeedback").innerText()).includes("ponto inicial"),await page.locator("#lessonFeedback").innerText());assert.equal((await saved()).records.y1_magia_05.step,3);
 await page.reload();await open();await stage(3);assert.equal(await card().getAttribute("data-gesture"),"stairs");
 // Actual keyboard stroke with no synthesized engine mutation.
 await board().focus();await page.keyboard.press("Space");
 for(let i=0;i<23;i++)await page.keyboard.press("ArrowDown");
 for(let i=0;i<22;i++)await page.keyboard.press("ArrowRight");
 await page.keyboard.press("Enter");assert(await submit().isEnabled());
 if(shot){await mkdir(shot,{recursive:true});await card().scrollIntoViewIfNeeded();await page.screenshot({path:shot+"/gesture-guided-keyboard.png"});}
 await submit().tap();await stage(4);
 for(const a of ["erase","start","arc"])await tapLessonAction(page,a);
 assert.equal(await card().getAttribute("data-gesture"),"arc");
 for(const [width,height] of [[320,568],[844,390]]){await page.setViewportSize({width,height});assert(await page.evaluate(()=>{const d=document.querySelector("#lessonDialog");return d.scrollWidth<=d.clientWidth+2;}));}
 await page.setViewportSize({width:390,height:844});await drawGesture(page,board(),traceSample(GESTURE_PATTERNS.arc));assert(await submit().isEnabled());
 if(shot){await card().scrollIntoViewIfNeeded();await page.screenshot({path:shot+"/gesture-independent-touch.png"});}
 await submit().tap();await stage(5);await tapLessonAction(page,"continue");await stage(6);await tapLessonAction(page,"continue");await stage(7);
 for(const a of ["first","second","third"])await tapLessonAction(page,a);
 await page.setViewportSize({width:844,height:390});await drawGesture(page,board(),traceSample(GESTURE_PATTERNS.turns));assert(await submit().isEnabled());
 if(shot){await card().scrollIntoViewIfNeeded();await page.screenshot({path:shot+"/gesture-final-landscape.png"});}
 await submit().tap();await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records.y1_magia_05.stage===8);assert.equal((await saved()).records.y1_magia_05.stage,8);assert.equal((await saved()).records.y1_magia_05.mistakes,1);assert.deepEqual(errors,[]);
 console.log("AURORA_GESTURE_REAL_GAME_TOUCH_KEYBOARD_RETRY_RELOAD_MOBILE_LANDSCAPE_PASS");
}finally{await browser.close();}
