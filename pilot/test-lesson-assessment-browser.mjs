import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {mkdir} from "node:fs/promises";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const useWebKit=process.env.AURORA_LESSON_ENGINE==="webkit",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress);
const button=id=>p.locator("#lessonDialog [data-lesson-action='"+id+"']");
const stage=n=>p.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
const open=async()=>{await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();await openLessonCard(p,'[data-lesson-id="y1_historia_01"]',"tap");};
try{
 await p.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(url,{waitUntil:"domcontentloaded"});await waitMovementReady(p);await open();
 for(let i=0;i<3;i++){await stage(i);await tapLessonAction(p,"continue");}
 await stage(3);await tapLessonAction(p,"register");await stage(4);
 const before=await save();assert(await button("submit-answer").isDisabled());
 await button("rumor").tap();assert.deepEqual(await save(),before);assert.equal(await button("rumor").getAttribute("aria-pressed"),"true");
 await button("book").tap();assert.deepEqual(await save(),before);assert.equal(await button("rumor").getAttribute("aria-pressed"),"false");
 await button("submit-answer").tap();
 const wrong=await save();assert.equal(wrong.records.y1_historia_01.stage,4);assert.equal(wrong.records.y1_historia_01.mistakes,before.records.y1_historia_01.mistakes+1);
 assert(!(await p.locator("#lessonFeedback").innerText()).includes(LESSONS.find(l=>l.id==="y1_historia_01").stages[4].options.find(o=>o.id==="book").feedback));
 assert.equal(await p.locator('#lessonDialog [data-guided="true"]').count(),0);
 await button("review-study").tap();assert(await p.getByText("Notas da introdução").isVisible());await button("review-study").tap();assert(!(await p.getByText("Notas da introdução").count()));
 for(const [width,height] of [[320,568],[844,390],[1920,1080]]){await p.setViewportSize({width,height});assert(await p.evaluate(()=>{const d=document.querySelector("#lessonDialog");return d.scrollWidth<=d.clientWidth+2;}));}
 if(process.env.AURORA_ASSESSMENT_SHOTS){await mkdir(process.env.AURORA_ASSESSMENT_SHOTS,{recursive:true});await p.screenshot({path:process.env.AURORA_ASSESSMENT_SHOTS+"/avaliacao-individual-1920.png"});}
 await button("dated").tap();assert.equal((await save()).records.y1_historia_01.stage,4);await button("submit-answer").tap();await stage(5);
 await tapLessonAction(p,"continue");await tapLessonAction(p,"continue");await stage(7);
 assert(await p.locator("[data-physical-requirement=history-study]").isVisible());assert.equal((await save()).records.y1_historia_01.stage,7);
 assert.deepEqual(errors,[]);console.log("LESSON_ASSESSMENT_TOUCH_CONFIRM_NO_ANSWER_LEAK_REVIEW_PHYSICAL_GATE_AND_VIEWPORTS_PASS");
}finally{await browser.close();}
