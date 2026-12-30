import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
// Focused real selector/interaction regression. Start with a valid completed
// lesson fixture; the dedicated magic browser test covers all classroom actions.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const exe=process.env.AURORA_CHROMIUM_PATH,isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];const watch=p=>{p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push("External request "+r.url());});};
const ready=async(p,room)=>p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.room===r&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000});
const mastery={version:1,records:Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]))};
const story=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const status=p=>p.evaluate(()=>window.__auroraDebug.getQuickSpells());
const touch=p=>p.locator("#touchInteract").tap();
const close=p=>p.locator("#dialogClose").tap();
const msg=(p,t)=>p.waitForFunction(t=>document.getElementById("dialogText").textContent.includes(t),t,{timeout:30000});
const feedback=(p,t)=>p.waitForFunction(t=>{const e=document.getElementById("quickSpellFeedback");return !e.hidden&&e.textContent.includes(t);},t,{timeout:10000});
async function near(p,id,x,z){await waitMovementReady(p);await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)},{x,z});if(id)await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});}
async function stairs(p,id,fromHall=false){await near(p,fromHall?"grand-stairs":"academic-stairs",0,fromHall?-53.2:6.7);await touch(p);await p.locator('[data-academic-sector="'+id+'"]').tap();await ready(p,id);}
async function selector(p,ids,open=true){if(open){await waitMovementReady(p);await p.locator("#quickSpellToggle").tap();}await p.locator("#quickSpellDialog[open]").waitFor();assert.deepEqual(await p.locator("[data-quick-spell]").evaluateAll(btns=>btns.map(b=>b.dataset.quickSpell)),ids);}
async function idleFx(p){await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});}
const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"});
try{
 const p=await phone.newPage();watch(p);await p.addInitScript(mastery=>{if(localStorage.getItem("aurora-pilot-v1"))return;
 localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
 localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:mastery}));
 localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},mastery);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"hall");await waitMovementReady(p);
 await p.keyboard.press("q");await selector(p,["lumen","clarus"],false);
 await p.keyboard.press("2");await p.locator("#quickSpellDialog").waitFor({state:"hidden"});assert.equal((await status(p)).active,"clarus");assert.equal(await p.locator("#magic").getAttribute("data-active-spell"),"clarus");assert(!await p.evaluate(()=>window.__auroraDebug.getCastPresentation()?.active),"Selection must not cast");
 const baseline=await story(p);
 await p.locator("#magic").tap();await feedback(p,"Nenhuma inscrição autorizada");assert.equal(await p.evaluate(()=>window.__auroraDebug.getCastPresentation().variant),"clarus");assert.deepEqual((await story(p)).narrativeProgress,baseline.narrativeProgress);await idleFx(p);
 await selector(p,["lumen","clarus"]);await p.locator('[data-quick-spell="lumen"]').tap();assert.equal((await status(p)).active,"lumen");await p.locator("#magic").tap();await feedback(p,"Nenhum objeto foi alterado");assert.equal(await p.evaluate(()=>window.__auroraDebug.getCastPresentation().variant),"lumen");await idleFx(p);
 await p.keyboard.press("3");await feedback(p,"Nenhum efeito foi aplicado");assert(!(await story(p)).narrativeProgress?.spellPractice);assert(!await p.evaluate(()=>window.__auroraDebug.getCastPresentation()?.active));
 await stairs(p,"academic-floor-2",true);await near(p,"academic-info-orientacao_academica",-12.15,-8.6);await touch(p);await msg(p,"Autorização de circulação concedida");await close(p);await stairs(p,"academic-floor-4");
 const [ventus,motus,aqua]=PRACTICE_STATIONS;await near(p,ventus.id,ventus.approachX,ventus.z);await touch(p);await playPracticeChallenge(p,"ventus");await msg(p,"Aplicação ambiental registrada");await close(p);await idleFx(p);
 await selector(p,["lumen","clarus","ventus"]);await p.locator('[data-quick-spell="ventus"]').tap();await near(p,motus.id,motus.approachX,motus.z);await p.locator("#magic").tap();await msg(p,"Este alvo foi preparado para Motus");assert.deepEqual((await story(p)).narrativeProgress.spellPractice.completed,["ventus"]);assert(!await p.evaluate(()=>window.__auroraDebug.getCastPresentation()?.active));await close(p);
 await p.keyboard.press("4");await playPracticeChallenge(p,"motus");await msg(p,"Aplicação ambiental registrada");await close(p);await idleFx(p);await near(p,aqua.id,aqua.approachX,aqua.z);await touch(p);await playPracticeChallenge(p,"aqua");await msg(p,"Aplicação ambiental registrada");await close(p);
 const all=["lumen","clarus","ventus","motus","aqua"];assert.deepEqual((await story(p)).narrativeProgress.spellPractice.completed,all.slice(2));await selector(p,all);await p.locator("#quickSpellClose").tap();
 for(const viewport of [{width:844,height:390},{width:320,height:568}]){
  await p.setViewportSize(viewport);await selector(p,all);
  const layout=await p.evaluate(()=>{const d=document.getElementById("quickSpellDialog").getBoundingClientRect(),b=document.getElementById("quickSpellToggle").getBoundingClientRect();return {dialog:[d.x,d.y,d.right,d.bottom],button:[b.width,b.height],w:innerWidth,h:innerHeight};});
  assert(layout.dialog[0]>=0&&layout.dialog[1]>=0&&layout.dialog[2]<=layout.w+1&&layout.dialog[3]<=layout.h+1,JSON.stringify(layout));assert(layout.button.every(n=>n>=44),JSON.stringify(layout));
  await p.locator('[data-quick-spell="aqua"]').tap();assert.equal((await status(p)).active,"aqua");
 }
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.activeLights<=3&&perf.estimatedSceneResourceMiB<=105,JSON.stringify(perf));
 const practice=(await story(p)).narrativeProgress.spellPractice;await near(p,"academic-return",-2.25,5.6);await touch(p);await ready(p,"hall");await p.reload({waitUntil:"domcontentloaded"});await ready(p,"hall");assert.deepEqual((await status(p)).learned,all);assert.equal((await status(p)).active,"lumen");
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await download.path();
 const desk=await browser.newContext({viewport:{width:1280,height:720}});try{const dst=await desk.newPage();watch(dst);dst.on("dialog",d=>d.accept());await dst.goto(url,{waitUntil:"domcontentloaded"});await ready(dst,"court");await waitMovementReady(dst);
 await dst.locator("#quickSpellToggle").click();assert.equal(await dst.locator("[data-quick-spell]").count(),0);assert(await dst.locator("#magic").isDisabled());await dst.locator("#quickSpellClose").click();
 await dst.locator("#journeyButton").click();await Promise.all([dst.waitForEvent("domcontentloaded"),dst.locator("#saveFile").setInputFiles(file)]);await ready(dst,"hall");assert.deepEqual((await status(dst)).learned,all);assert.deepEqual((await story(dst)).narrativeProgress.spellPractice,practice);}
 finally{await desk.close();}
 assert.deepEqual(errors,[]);console.log("QUICK_SPELLS_BROWSER_FREE_WAND_NO_FAKE_EFFECTS_TOUCH_KEY_TARGET_GATES_ORIENTATION_PORTABLE_PASS",JSON.stringify({draws:perf.drawCalls,lights:perf.activeLights,estimateMiB:perf.estimatedSceneResourceMiB,engine:isWebKit?"WebKit":"Chromium"}));
}finally{await phone.close();await browser.close();}
