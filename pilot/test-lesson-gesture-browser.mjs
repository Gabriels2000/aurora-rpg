import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {drawGesture,tapLessonAction} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_GESTURE_URL||"http://127.0.0.1:4196/";
let fixture=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>/^y1_magia_0[1-4]$/.test(l.id)))for(const s of lesson.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(fixture,lesson.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);fixture=r.progress;}
const browser=await chromium.launch({headless:true, ...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
await page.route(url,route=>route.fulfill({contentType:"text/html",body:`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Teste do caderno real</title><body style="background:#12242d"><div class="today-section"><div id="todayAgenda"></div></div><script type="module">
import {mountLessonUI} from "/src/ui/lesson-ui.js";
let progress=JSON.parse(localStorage.getItem("test-lesson-progress")||"null")||${JSON.stringify(fixture)};
const ui=mountLessonUI({getProgress:()=>progress,saveProgress:p=>{progress=p;localStorage.setItem("test-lesson-progress",JSON.stringify(p));return true;},available:()=>true,canOpen:()=>true,clearInput:()=>{}});
</script></body></html>`}));
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("test-lesson-progress")));
const stage=async n=>page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
const open=async()=>{await page.locator("#lessonOpen").tap();await openLessonCard(page,'[data-lesson-id="y1_magia_05"]',"tap");};
const card=()=>page.locator(".gesture-card"),board=()=>card().locator(".gesture-board"),submit=()=>card().locator("button[data-lesson-action]");
const shot=process.env.AURORA_GESTURE_CAPTURE_DIR;
async function layout(width,height){
 await page.setViewportSize({width,height});await card().scrollIntoViewIfNeeded();
 const rects=await page.evaluate(()=>{
  const dialog=document.querySelector("#lessonDialog"),card=dialog.querySelector(".gesture-card"),board=card.querySelector(".gesture-board"),buttons=[...card.querySelectorAll(".gesture-controls button")];
  const r=x=>{const a=x.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height};};
  return {dialog:r(dialog),card:r(card),board:r(board),buttons:buttons.map(r),horizontalOverflow:dialog.scrollWidth-dialog.clientWidth};
 });
 assert(rects.horizontalOverflow<=2,JSON.stringify(rects));
 assert(rects.board.width>=240&&rects.board.height>=135,JSON.stringify(rects));
 for(const hit of rects.buttons){assert(hit.height>=44&&hit.width>=44,JSON.stringify(rects));assert(hit.top>=Math.max(0,rects.dialog.top)-1&&hit.bottom<=Math.min(height,rects.dialog.bottom)+1,JSON.stringify(rects));}
 assert(rects.board.top>=Math.max(0,rects.dialog.top)-1&&rects.board.bottom<=Math.min(height,rects.dialog.bottom)+1,JSON.stringify(rects));
 if(shot&&width===320){await mkdir(shot,{recursive:true});await page.screenshot({path:shot+"/gesture-compact-320.png"});}
 console.log("AURORA_GESTURE_LAYOUT",width,height,JSON.stringify(rects));
}
try{
 await page.goto(url);await open();
 for(let i=0;i<3;i++){await stage(i);await tapLessonAction(page,"continue");}
 await stage(3);for(const a of ["mark","ab","bc"])await tapLessonAction(page,a);
 assert.equal(await card().getAttribute("data-gesture"),"stairs");assert(await submit().isDisabled());
 const guided=GESTURE_PATTERNS.stairs;
 await drawGesture(page,board(),traceSample(guided).reverse());assert(await submit().isEnabled());await submit().tap();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("test-lesson-progress")).records.y1_magia_05.mistakes===1);await stage(3);assert((await page.locator("#lessonFeedback").innerText()).includes("ponto inicial"),await page.locator("#lessonFeedback").innerText());assert.equal((await saved()).records.y1_magia_05.step,3);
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
 for(const [width,height] of [[320,568],[844,390]])await layout(width,height);
 await page.setViewportSize({width:390,height:844});await drawGesture(page,board(),traceSample(GESTURE_PATTERNS.arc));assert(await submit().isEnabled());
 if(shot){await card().scrollIntoViewIfNeeded();await page.screenshot({path:shot+"/gesture-independent-touch.png"});}
 await submit().tap();await stage(5);await tapLessonAction(page,"continue");await stage(6);await tapLessonAction(page,"continue");await stage(7);
 for(const a of ["first","second","third"])await tapLessonAction(page,a);
 await layout(844,390);await drawGesture(page,board(),traceSample(GESTURE_PATTERNS.turns));assert(await submit().isEnabled());
 if(shot){await card().scrollIntoViewIfNeeded();await page.screenshot({path:shot+"/gesture-final-landscape.png"});}
 await submit().tap();await page.waitForFunction(()=>JSON.parse(localStorage.getItem("test-lesson-progress")).records.y1_magia_05.stage===8);assert.equal((await saved()).records.y1_magia_05.stage,8);assert.equal((await saved()).records.y1_magia_05.mistakes,1);assert.deepEqual(errors,[]);
 console.log("AURORA_GESTURE_REAL_BROWSER_UI_TOUCH_KEYBOARD_RETRY_RELOAD_MOBILE_LANDSCAPE_PASS");
}finally{await browser.close();}
