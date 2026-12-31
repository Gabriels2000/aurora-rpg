// Run only in serial browser slot after integrated build. Fixture prior actual
// lesson/research engine actions; no notebook progress seeded.
import assert from "node:assert/strict";
import {readFile,mkdir} from "node:fs/promises";
import {chromium,webkit} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {emptyNarrativeProgress,narrativeFacts,guardianAction,applyResearchAction} from "./src/narrative-engine.js";
import {notebookView,NOTEBOOK_STEPS} from "./src/lote8-year1-mission-notebook.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.NOTEBOOK_TEST_URL||"http://127.0.0.1:4173",web=process.env.AURORA_NOTEBOOK_ENGINE==="webkit";
const browser=web?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
for(const lesson of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||l.id==="y1_historia_01"))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
 const r=applyLessonAction(story.lessonProgress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);story.lessonProgress=r.progress;}
for(const [type,choice] of [["interact"],["answer","provisional"]]){const r=guardianAction(story.narrativeProgress,narrativeFacts(story,wallet),{actor:"portrait",type,choice});assert(r.changed);story.narrativeProgress=r.progress;}
for(const action of [{actor:"elowen",type:"interact"},{actor:"elowen",type:"answer",choice:"survey"},{actor:"research-medallion",type:"interact"},{actor:"research-medallion",type:"cast",spell:"lumen"},{actor:"research-medallion",type:"cast",spell:"clarus"}]){
 const r=applyResearchAction(story.narrativeProgress,narrativeFacts(story,wallet),action);assert(r.changed);story.narrativeProgress=r.progress;
}
const position={version:1,room:"court",x:0,z:-8.2};validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,{version:1,hp:100,maxHp:100},null]});
const errors=[],external=[],mobile={viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true};
function watch(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});p.on("dialog",d=>d.accept());}
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const record=async p=>(await saved(p)).narrativeProgress.signalNotebook;
async function ready(p){await p.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room==="court"&&d.frameCount>3&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active");},undefined,{timeout:90000});}
async function open(p){await p.waitForFunction(()=>window.__auroraDebug?.getNearbyActor()==="research-medallion",undefined,{timeout:20000});await p.locator("#touchInteract").tap();await p.locator("#signalNotebookOpen").tap();}
async function close(p){await p.locator("#dialogClose").tap();}
async function take(p,name){if(!process.env.NOTEBOOK_SCREENSHOT_DIR)return;await mkdir(process.env.NOTEBOOK_SCREENSHOT_DIR,{recursive:true});await p.screenshot({path:process.env.NOTEBOOK_SCREENSHOT_DIR+"/"+name+".png"});}
const c=await browser.newContext(mobile);
try{
 const p=await c.newPage();watch(p);await p.addInitScript(({position,story,wallet})=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));
 },{position,story,wallet});await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p);
 const before=await saved(p);
 await open(p);await take(p,"01-silhuetas-ael");await p.locator('[data-notebook-choice="missing"]').tap();assert.equal(await record(p),undefined);
 await p.locator('[data-notebook-choice="observed"]').tap();assert.equal((await record(p)).completed.length,1);
 await take(p,"02-traco-ael");const e=notebookView(await record(p)).exercise;
 if(!web){const surface=p.locator("[data-notebook-exercise] svg").first();await surface.scrollIntoViewIfNeeded();const b=await surface.boundingBox(),[x1,y1,x2,y2]=e.target;
  const world=(x,y)=>({x:b.x+(x+.36)/.72*b.width,y:b.y+(y+.36)/.72*b.height});
  let q=world(x1,y1);await p.mouse.move(q.x,q.y);await p.mouse.down();q=world(x2,y2);await p.mouse.move(q.x,q.y,{steps:12});await p.mouse.up();
 }else await p.locator('[data-notebook-choice="segment-0"]').tap();
 assert.equal((await record(p)).completed.length,2);
 await close(p);await p.reload({waitUntil:"domcontentloaded"});await ready(p);assert.equal((await record(p)).completed.length,2);await open(p);
 let step=notebookView(await record(p));
 while(!step.done){const e=step.exercise,choice=e.kind==="shape"?"observed":e.kind==="trace"?"segment-"+e.completedStrokes:"copy-observed";
  if(e.kind==="provenance"){await p.locator('[data-notebook-choice="definitive"]').tap();assert.equal(notebookView(await record(p)).completed,step.completed);}
  await p.locator('[data-notebook-choice="'+choice+'"]').tap();const next=notebookView(await record(p));assert.equal(next.completed,step.completed+1);step=next;
 }
 assert.equal((await record(p)).completed.length,NOTEBOOK_STEPS.length);await take(p,"03-copia-registrada");
 const after=await saved(p);assert.deepEqual(after.narrativeProgress.research,before.narrativeProgress.research);assert.deepEqual(after.lessonProgress,before.lessonProgress);assert.deepEqual(after.academicAccess,before.academicAccess);assert.equal(after.actionBlockIndex,before.actionBlockIndex);
 await close(p);await open(p);assert((await p.locator("#dialogText").innerText()).includes("já consta"));assert.deepEqual(await record(p),after.narrativeProgress.signalNotebook);await close(p);
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="history"]').tap();const figures=p.locator("[data-notebook-evidence=true]");assert.equal(await figures.count(),1);assert.equal(await figures.locator("svg").count(),2);await take(p,"04-grimorio-copia");await p.locator("#bookClose").tap();
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const path=await d.path();const exported=JSON.parse(await readFile(path,"utf8"));assert.deepEqual(exported.records[1].narrativeProgress.signalNotebook,after.narrativeProgress.signalNotebook);await p.locator("#journey form button").tap();
 const receiver=await browser.newContext({...mobile,viewport:{width:844,height:390}});try{const q=await receiver.newPage();watch(q);await q.goto(url,{waitUntil:"domcontentloaded"});await ready(q);await q.locator("#journeyButton").tap();await Promise.all([q.waitForEvent("domcontentloaded"),q.locator("#saveFile").setInputFiles(path)]);await ready(q);assert.deepEqual(await record(q),after.narrativeProgress.signalNotebook);await open(q);assert((await q.locator("#dialogText").innerText()).includes("já consta"));await close(q);}finally{await receiver.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("LOTE8_C03_NOTEBOOK_BROWSER_POINTER_TOUCH_RELOAD_PORTABLE_AND_EVIDENCE_PASS",web?"WebKit":"Chromium");
}finally{await c.close();await browser.close();}
