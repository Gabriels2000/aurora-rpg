// Real UI actions only after the arrival fixture; no seeded lesson progress.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const exe=process.env.AURORA_CHROMIUM_PATH,isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const errors=[];
const watch=p=>{p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push("External request "+r.url());});};
async function ready(p,room){await p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.room===r&&document.querySelector("#todayAgenda li")&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});}
const filter=LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).sort((a,b)=>a.id.localeCompare(b.id));
const seed=()=>{if(localStorage.getItem("aurora-pilot-v1"))return;
localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));};
const story=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const action=(p,id)=>p.locator("#lessonDialog [data-lesson-action='"+id+"']").tap();
const lessonButton=(p,id)=>p.locator("#lessonDialog [data-lesson-id='"+id+"']");
async function open(p){await p.locator("#todayToggle").tap();await p.locator("#lessonOpen").tap();}
async function atStage(p,n){await p.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n,{timeout:15000,polling:100});}
const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"});
try{
 const p=await phone.newPage();watch(p);await p.addInitScript(seed);await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"hall");await open(p);
 assert(await lessonButton(p,"y1_magia_10").isDisabled());assert(await lessonButton(p,"y1_magia_02").isDisabled());
 for(const [idx,lesson] of filter.entries()){
   assert(await lessonButton(p,lesson.id).isEnabled());await lessonButton(p,lesson.id).tap();
   for(const [n,stage] of lesson.stages.entries()){
     await atStage(p,n);
     if(stage.type==="dialogue"){await action(p,"continue");continue;}
     if(stage.simulation){assert(await p.locator(".magic-practice-svg").isVisible());assert((await p.locator(".lesson-simulation").innerText()).includes(stage.simulation.states[0]));}
     if(n===3&&idx===9){const wrong=stage.options.find(o=>o.id!==stage.order[0]);await action(p,wrong.id);await atStage(p,n);assert.equal((await story(p)).lessonProgress.records[lesson.id].step,0);assert((await p.locator("#lessonFeedback").innerText()).includes(wrong.feedback));}
     for(const [step,id] of stage.order.entries()){
       await action(p,id);
       if(step<stage.order.length-1){
         await atStage(p,n);
         if(stage.simulation)assert((await p.locator(".lesson-simulation").innerText()).includes(stage.simulation.states[step+1]));
         if(idx===4&&n===3&&step===0){
           await p.reload({waitUntil:"domcontentloaded"});await ready(p,"hall");await open(p);await lessonButton(p,lesson.id).tap();
           await atStage(p,n);assert((await p.locator(".lesson-simulation").innerText()).includes(stage.simulation.states[1]));
         }
       }
     }
   }
   assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
   if(idx<9)assert(!((await story(p)).lessonProgress.records.y1_magia_10?.stage===8));
   await action(p,"back");
   console.log("MAGIA_Y1_UI_MASTERY",lesson.id);
 }
 const finished=await story(p);assert.equal(finished.actionDay,2);assert.equal(finished.lessonProgress.records.y1_magia_10.stage,8);
 await p.locator("#lessonDialog header button").tap();await p.locator("#todayClose").tap();await p.locator("#compass").tap();
 assert((await p.locator("#bookPages").innerText()).includes("Clarus: nitidez e observação"));
 await p.locator("#bookClose").tap();await p.locator("#journeyButton").tap();
 const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const file=await download.path();const desktop=await browser.newContext({viewport:{width:1280,height:720}});
 try{
  const dst=await desktop.newPage();watch(dst);dst.on("dialog",d=>d.accept());await dst.goto(url,{waitUntil:"domcontentloaded"});await ready(dst,"court");
  await dst.locator("#journeyButton").click();await Promise.all([dst.waitForEvent("domcontentloaded"),dst.locator("#saveFile").setInputFiles(file)]);await ready(dst,"hall");
  assert.deepEqual((await story(dst)).lessonProgress,finished.lessonProgress);
  await dst.locator("#compass").click();assert((await dst.locator("#bookPages").innerText()).includes("Clarus: nitidez e observação"));
 }finally{await desktop.close();}
 assert.deepEqual(errors,[]);console.log("MAGIA_Y1_10_CLASSROOM_TOUCH_PROGRESS_ILLUSTRATIONS_RELOAD_CROSS_DEVICE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await phone.close();await browser.close();}
