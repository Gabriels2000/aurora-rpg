import {tapLessonAction} from "./lesson-test-actions.mjs";
// Local Vite preview on port 4173; optional installed Chromium executable.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {HISTORY_STUDY} from "./src/history-study.js";
import {waitMovementReady} from "./movement-ready.mjs";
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
async function assertResearchBoundary(journal,reported){
  // The Elowen consultation is now genuinely implemented, not planned.
  // It becomes available only after the verified portrait report. It must
  // not be completed by the report or unlock its downstream safety gate.
  for(const [id,state] of [
    ["y1_ch02_elowen",reported?"available":"locked"],
    ["y1_ch02_authorization","locked"],
    ["y1_ch03_first_glyph","locked"],
    ["y1_ch03_glyph","locked"],
    ["y1_ch04_night","locked"],
    ["y1_ch11_seal","locked"],
    ["y1_ch02_catalog","locked"]
  ])assert.equal(await journal.locator('[data-mission-id="'+id+'"]').getAttribute("data-state"),state,id);
}
function assertNoResearchAdvance(story){
  const research=story.narrativeProgress?.research;
  assert.equal(research?.consulted??false,false);
  assert.equal(research?.authorized??false,false);
  assert.equal(research?.inspected??false,false);
  assert.equal(research?.ghostConsulted??false,false);
  assert.deepEqual(research?.runes??[],[]);
  assert.equal(research?.reviewed??false,false);
  assert.equal(research?.night??null,null);
  assert.equal(research?.seal??false,false);
}
const lessonTap=(p,id)=>tapLessonAction(p,id);
async function finishHistoryPractical(page,lesson){
  assert(await page.locator('[data-physical-requirement="history-study"]').isVisible());
  await lessonTap(page,"history-study-return");await page.locator("#todayClose").tap();
  async function actor(id,x,z){await arrive(page,id,x,z);await page.locator("#touchInteract").tap();}
  async function stairs(id,fromHall=false){await actor(fromHall?"grand-stairs":"academic-stairs",0,fromHall?-53.2:6.7);await page.locator('[data-academic-sector="'+id+'"]').tap();await ready(page,id);}
  await stairs("academic-floor-2",true);await actor("academic-info-orientacao_academica",-11.25,-8.6);
  assert.match(await page.locator("#dialogText").innerText(),/Autorização de circulação concedida/);await page.locator("#dialogClose").tap();
  await stairs("academic-floor-6");await page.waitForFunction(()=>window.__auroraDebug.getHistoryStudyStatus()?.actors?.length===4);
  const actors=await page.evaluate(()=>window.__auroraDebug.getHistoryStudyStatus().actors);
  for(const a of actors.slice(0,3)){await actor(a.id,a.x,a.z);await page.locator("#dialogClose").tap();}
  const comparison=actors[3];await actor(comparison.id,comparison.x,comparison.z);
  await page.locator('[data-history-study-answer="'+HISTORY_STUDY[0].correct+'"]').tap();await page.locator("#dialogClose").tap();
  assert.equal((await snapshot(page)).lessonProgress.historyStudy.verified[0],true);
  await actor("academic-return",-2.25,5.6);await ready(page,"hall");await waitMovementReady(page);
  await page.locator("#todayToggle").tap();await page.locator("#lessonOpen").tap();await page.locator("#lessonDialog").waitFor({state:"visible"});await page.locator("#lessonDialog [data-lesson-id='"+lesson.id+"']").tap();
}
async function completeLesson(page,lesson){
  await page.locator("#lessonDialog [data-lesson-id='"+lesson.id+"']").tap();
  for(let i=0;i<lesson.stages.length;i++){
    await page.waitForFunction(i=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(i),i);
    if(lesson.id==="y1_historia_01"&&i===7)await finishHistoryPractical(page,lesson);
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
  await assertResearchBoundary(j,false);assertNoResearchAdvance(await snapshot(page));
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
  const prerequisiteIds=["y1_magia_01","y1_historia_01"];
  const prerequisites=LESSONS.filter(lesson=>prerequisiteIds.includes(lesson.id));
  assert.equal(prerequisites.length,prerequisiteIds.length,"Both real prerequisite lessons must exist");
  for(const lesson of prerequisites)await completeLesson(page,lesson);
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
  assertNoResearchAdvance(await snapshot(page));
  await page.locator('[data-narrative-answer="provisional"]').tap();
  assert((await page.locator("#dialogText").innerText()).includes("Missão concluída"));
  await page.locator("#dialogClose").tap();
  const after=await snapshot(page);
  assert.deepEqual(after.narrativeProgress.guardian,{accepted:true,reported:true});
  assertNoResearchAdvance(after);
  assert.deepEqual(Object.keys(after.lessonProgress.records).sort(),[...prerequisiteIds].sort());
  assert.equal(after.actionDay,2);
  j=await journal(page);
  assert.equal(await j.locator('[data-mission-id="y1_ch02_guardian_report"]').getAttribute("data-state"),"complete");
  await assertResearchBoundary(j,true);
  await page.locator("#narrativeClose").tap();await page.locator("#todayClose").tap();
  await page.locator("#compass").tap();assert((await page.locator("#bookPages").innerText()).includes("leitura provisória contextualizada"));
  await page.locator("#bookClose").tap();
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  assert.deepEqual((await snapshot(page)).narrativeProgress,after.narrativeProgress);
  j=await journal(page);await assertResearchBoundary(j,true);
  await page.locator("#narrativeClose").tap();await page.locator("#todayClose").tap();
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
    assertNoResearchAdvance(await snapshot(target));
    await target.locator("#todayToggle").click();await target.locator("#narrativeAgenda button").click();
    await assertResearchBoundary(target.locator("#narrativeDialog"),true);
    await target.locator("#narrativeClose").click();await target.locator("#todayClose").click();
    await arrive(target,"portrait",-26.6,-37.6);await target.keyboard.press("e");
    assert((await target.locator("#dialogText").innerText()).includes("já está registrada"));
    assert.deepEqual((await snapshot(target)).narrativeProgress,after.narrativeProgress);
  }finally{await desktop.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("NARRATIVE_PORTRAIT_MISSION_LESSONS_LUMEN_QA_PLANNED_LOCK_RELOAD_PORTABLE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await mobile.close();await browser.close();}
