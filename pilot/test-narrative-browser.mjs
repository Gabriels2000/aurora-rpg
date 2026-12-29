// Local Vite preview on port 4173; optional installed Chromium executable.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
const url="http://127.0.0.1:4173";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const isWebKit=process.env.AURORA_NARRATIVE_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({
  headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]
});
const errors=[],external=[];
function inspect(page){
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
  page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
}
async function ready(page,room){
  await page.waitForFunction(room=>{
    const a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&window.__auroraDebug?.room===room&&document.querySelector("#todayAgenda li");
  },room,{timeout:90000,polling:100});
}
const snapshot=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function arrive(page,id,x,z){
  await page.evaluate(({x,z})=>{
    const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);
  },{x,z});
  await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});
}
async function journal(page){
  await page.locator("#todayToggle").tap();await page.locator("#narrativeAgenda button").tap();
  const journal=page.locator("#narrativeDialog");
  assert(await journal.isVisible());
  assert.equal(await journal.locator("details").count(),12);
  assert.equal(await journal.locator('[data-chapter-id="y1_ch01"]').getAttribute("data-state"),"complete");
  assert.equal(await journal.locator('[data-chapter-id="y1_ch02"]').getAttribute("data-state"),"active");
  assert.equal(await journal.locator('[data-chapter-id="y1_ch03"]').getAttribute("data-state"),"locked");
  return journal;
}
const lessonTap=(p,id)=>p.locator("#lessonDialog [data-lesson-action='"+id+"']").tap();
async function completeLesson(page,lesson){
  await page.locator("#lessonDialog [data-lesson-id='"+lesson.id+"']").tap();
  for(let i=0;i<lesson.stages.length;i++){
    await page.waitForFunction(i=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(i),i);
    const s=lesson.stages[i];
    if(s.type==="dialogue")await lessonTap(page,"continue");
    else for(const action of s.type==="choice"?[s.correct]:s.order)await lessonTap(page,action);
  }
  assert((await page.locator("#lessonBody").innerText()).includes("8/8"));
  await lessonTap(page,"back");
}
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",acceptDownloads:true});
try{
  const page=await mobile.newPage();inspect(page);
  // Ordinary post-arrival save fixture; no lesson, discovery or mission state is injected.
  await page.addInitScript(()=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:-26.6,z:-37.6}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
  });
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");
  let j=await journal(page);
  assert.equal(await j.locator('[data-mission-id="y1_ch02_guardian_report"]').getAttribute("data-state"),"available");
  await page.locator("#narrativeClose").tap();await page.locator("#todayClose").tap();
  await arrive(page,"portrait",-26.6,-37.6);await page.locator("#touchInteract").tap();
  assert((await page.locator("#dialogText").innerText()).includes("Uma anotação à luz"));
  await page.locator("#dialogClose").tap();
  assert.deepEqual((await snapshot(page)).narrativeProgress.guardian,{accepted:true,reported:false});
  await page.locator("#touchInteract").tap();
  assert((await page.locator("#dialogText").innerText()).includes("Ainda precisamos de evidências"));
  await page.locator("#dialogClose").tap();
  // Complete both prerequisite lessons through actual teacher dialogue and actions.
  await page.locator("#todayToggle").tap();await page.locator("#lessonOpen").tap();
  for(const lesson of LESSONS)await completeLesson(page,lesson);
  await page.locator("#lessonDialog .lesson-close").first().tap();await page.locator("#todayClose").tap();
  // Actually reveal the existing annotation using the mobile Lumen interaction.
  await arrive(page,"discovery-guardian-seal",-27.6,-36.2);await page.locator("#touchInteract").tap();
  assert((await page.locator("#dialogText").innerText()).includes("Anotação da guardiã"));
  await page.locator("#dialogClose").tap();
  await arrive(page,"portrait",-26.6,-37.6);await page.locator("#touchInteract").tap();
  assert(await page.locator("#narrativeChoices").isVisible());
  await page.locator('[data-narrative-answer="definitive"]').tap();
  assert((await page.locator("#dialogText").innerText()).includes("não comprova"));
  assert.equal((await snapshot(page)).narrativeProgress.guardian.reported,false);
  await page.locator('[data-narrative-answer="provisional"]').tap();
  assert((await page.locator("#dialogText").innerText()).includes("Missão concluída"));
  await page.locator("#dialogClose").tap();
  const after=await snapshot(page);
  assert.deepEqual(after.narrativeProgress.guardian,{accepted:true,reported:true});
  assert.equal(after.actionDay,2);
  j=await journal(page);
  assert.equal(await j.locator('[data-mission-id="y1_ch02_guardian_report"]').getAttribute("data-state"),"complete");
  assert.equal(await j.locator('[data-mission-id="y1_ch02_elowen"]').getAttribute("data-state"),"planned");
  await page.locator("#narrativeClose").tap();await page.locator("#todayClose").tap();
  await page.locator("#compass").tap();assert((await page.locator("#bookPages").innerText()).includes("leitura provisória contextualizada"));
  await page.locator("#bookClose").tap();
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  assert.deepEqual((await snapshot(page)).narrativeProgress,after.narrativeProgress);
  await page.locator("#journeyButton").tap();
  const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
  const file=await download.path();
  const desktop=await browser.newContext({viewport:{width:1280,height:720}});
  try{
    const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());
    await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
    await target.locator("#journeyButton").click();
    await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(file)]);
    await ready(target,"hall");
    assert.deepEqual((await snapshot(target)).narrativeProgress,after.narrativeProgress);
    await arrive(target,"portrait",-26.6,-37.6);await target.keyboard.press("e");
    assert((await target.locator("#dialogText").innerText()).includes("já está registrada"));
    assert.deepEqual((await snapshot(target)).narrativeProgress,after.narrativeProgress);
  }finally{await desktop.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("NARRATIVE_PORTRAIT_MISSION_LESSONS_LUMEN_QA_PLANNED_LOCK_RELOAD_PORTABLE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await mobile.close();await browser.close();}
