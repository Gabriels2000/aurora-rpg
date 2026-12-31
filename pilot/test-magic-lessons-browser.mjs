import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard,readVisibleOverview,revealLessonCard} from "./test-paged-ui-helpers.mjs";
import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
// Real UI actions only after the arrival fixture; no seeded lesson progress.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {mkdir} from "node:fs/promises";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const exe=process.env.AURORA_CHROMIUM_PATH,isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const errors=[];
const watch=p=>{p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push("External request "+r.url());});};
async function ready(p,room){await p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.room===r&&document.querySelector("#todayAgenda li")&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});}
const filter=LESSONS.filter(l=>/^y1_magia_(0[1-9]|1[01])$/.test(l.id)).sort((a,b)=>a.id.localeCompare(b.id));
const seed=()=>{if(localStorage.getItem("aurora-pilot-v1"))return;
localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));};
const story=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const action=(p,id)=>tapLessonAction(p,id);
const lessonButton=(p,id)=>p.locator("#lessonDialog [data-lesson-id='"+id+"']");
async function open(p){
 // room/loaded alone does not mean the transition mask has released input.
 // Wait for the same gameplay gate that guards lessonUI.open; preserve every
 // disabled-lesson and mastery assertion after opening.
 await waitMovementReady(p);await p.locator("#todayToggle").tap();
 await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();await p.locator("#lessonDialog[open]").waitFor({state:"visible",timeout:15000});
}
async function atStage(p,n){await p.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n,{timeout:15000,polling:100});}
async function near(p,id,x,z){await waitMovementReady(p);await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)},{x,z});await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});}
const touch=p=>p.locator("#touchInteract").tap();
const close=p=>p.locator("#dialogClose").tap();
const msg=(p,t)=>p.waitForFunction(t=>document.getElementById("dialogText").textContent.includes(t),t,{timeout:30000});
async function stairs(p,id,fromHall=false){await near(p,fromHall?"grand-stairs":"academic-stairs",0,fromHall?-53.2:6.7);await touch(p);await p.locator('[data-academic-sector="'+id+'"]').tap();await ready(p,id);}
async function returnHall(p){await near(p,"academic-return",-2.25,5.6);await touch(p);await ready(p,"hall");}
const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"});
try{
 const p=await phone.newPage();watch(p);await p.addInitScript(seed);await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"hall");
 // Reach the real practice floor using the existing earned permission, and
 // demonstrate that a target cannot confer mastery before a taught lesson.
 await stairs(p,"academic-floor-2",true);await near(p,"academic-info-orientacao_academica",-12.15,-8.6);await touch(p);await msg(p,"Autorização de circulação concedida");await close(p);
 await stairs(p,"academic-floor-4");const firstStation=PRACTICE_STATIONS[0];await near(p,firstStation.id,firstStation.approachX,firstStation.z);
 await touch(p);await msg(p,"Domine a aula canônica de Ventus");await close(p);assert(!(await story(p)).narrativeProgress.spellPractice);
 await returnHall(p);await open(p);
 await revealLessonCard(p,"y1_magia_10");assert(await lessonButton(p,"y1_magia_10").isDisabled());await revealLessonCard(p,"y1_magia_02");assert(await lessonButton(p,"y1_magia_02").isDisabled());
 for(const [idx,lesson] of filter.entries()){
   await openPresentLesson(p,lesson.id);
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
           await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-floor-4");await openPresentLesson(p,lesson.id);
           await atStage(p,n);assert((await p.locator(".lesson-simulation").innerText()).includes(stage.simulation.states[1]));
         }
       }
     }
   }
   assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
   if(idx<9)assert(!((await story(p)).lessonProgress.records.y1_magia_10?.stage===8));
   console.log("MAGIA_Y1_UI_MASTERY",lesson.id);
 }
 const finished=await story(p);assert(finished.actionDay>=2);assert.equal(finished.actionBlockIndex,2);assert.equal(finished.lessonProgress.records.y1_magia_10.stage,8);assert.equal(finished.lessonProgress.records.y1_magia_11.stage,8);
 await p.locator("#lessonDialog header button").tap();if(await p.locator("#todayClose").isVisible())await p.locator("#todayClose").tap();await p.locator("#compass").tap();
 assert((await readVisibleOverview(p)).includes("Clarus: nitidez e observação"));
 await p.locator('[data-grim-tab="spells"]').tap();
 for(const station of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
  const entry=p.locator('.grim-card[data-status="available"]').filter({hasText:station.name});
  assert.equal(await entry.count(),1);assert((await entry.innerText()).includes("Prática disponível"));
 }
 await p.locator("#bookClose").tap();
 // Classroom and supervised practice share the fourth level.
 const before=await p.evaluate(()=>window.__auroraDebug.getPracticeStatus());
 assert.equal(before.length,8);
 const capture=process.env.AURORA_PRACTICE_CAPTURE_DIR;if(capture)await mkdir(capture,{recursive:true});
 for(const station of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
   await near(p,station.id,station.approachX,station.z);
   assert((await p.locator("#touchInteract").innerText()).includes(station.name.toUpperCase()));
   await touch(p);await playPracticeChallenge(p,station.spell);await msg(p,"Aplicação ambiental registrada");
   assert.equal((await p.evaluate(()=>window.__auroraDebug.getCastPresentation())).variant,station.spell);
   await p.waitForFunction(id=>window.__auroraDebug.getPracticeStatus().some(s=>s.id===id&&s.done&&s.casts===1),station.id,{timeout:15000,polling:100});
   const angle=await p.evaluate(s=>{const p=window.__auroraDebug.player;const target=Math.atan2(s.x-p.position.x,s.z-p.position.z);return Math.abs(Math.atan2(Math.sin(target-p.rotation.y),Math.cos(target-p.rotation.y)));},station);
   assert(angle<.4,"Protagonist must turn toward the actual practice station");
   if(capture)await p.screenshot({path:capture+"/"+station.spell+".png"});
   await close(p);
 }
 const after=await p.evaluate(()=>window.__auroraDebug.getPracticeStatus());
 assert(after[0].rotation>before[0].rotation&&after[1].x>before[1].x&&after[2].scale>before[2].scale&&after[2].waterLevel>before[2].waterLevel&&after[3].indicatorLevel>before[3].indicatorLevel);
 const practice=(await story(p)).narrativeProgress.spellPractice;
 assert.deepEqual(practice.completed,["ventus","motus","aqua","flamma_minor"]);
 await near(p,firstStation.id,firstStation.approachX,firstStation.z);await touch(p);await msg(p,"Prática repetida");await close(p);
 assert.deepEqual((await story(p)).narrativeProgress.spellPractice,practice);
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());
 assert(perf.drawCalls<=150&&perf.activeLights<=3&&perf.estimatedSceneResourceMiB<=105,JSON.stringify(perf));
 await returnHall(p);assert.equal(await p.evaluate(()=>window.__auroraDebug.getSectorStatus().lastAcademicDisposal.remainingChildren),0);
 assert.deepEqual(await p.evaluate(()=>window.__auroraDebug.getPracticeStatus()),[]);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"hall");assert.deepEqual((await story(p)).narrativeProgress.spellPractice,practice);
 await p.locator("#compass").tap();const book=await readVisibleOverview(p);
 assert(book.includes("Corrente de ar; após a prática")&&book.includes("Deslocamento leve; procure peças móveis")&&book.includes("Água em pequena escala; examine recipientes"));
 await p.locator("#bookClose").tap();await p.locator("#journeyButton").tap();
 console.log("VENTUS_MOTUS_AQUA_FLAMMA_REAL_TOUCH_TARGETS_VISUAL_RESPONSE_REPEAT_RESOURCE_GATE_PASS",JSON.stringify({drawCalls:perf.drawCalls,lights:perf.activeLights,estimateMiB:perf.estimatedSceneResourceMiB}));
 const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const file=await download.path();const desktop=await browser.newContext({viewport:{width:1280,height:720}});
 try{
  const dst=await desktop.newPage();watch(dst);dst.on("dialog",d=>d.accept());await dst.goto(url,{waitUntil:"domcontentloaded"});await ready(dst,"court");
  await dst.locator("#journeyButton").click();await Promise.all([dst.waitForEvent("domcontentloaded"),dst.locator("#saveFile").setInputFiles(file)]);await ready(dst,"hall");
  assert.deepEqual((await story(dst)).lessonProgress,finished.lessonProgress);assert.deepEqual((await story(dst)).narrativeProgress.spellPractice,practice);
  await dst.locator("#compass").click();assert((await readVisibleOverview(dst)).includes("Clarus: nitidez e observação"));
 }finally{await desktop.close();}
 assert.deepEqual(errors,[]);console.log("MAGIA_Y1_11_CLASSROOM_TOUCH_PROGRESS_ILLUSTRATIONS_RELOAD_CROSS_DEVICE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await phone.close();await browser.close();}
