import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard,readVisibleOverview} from "./test-paged-ui-helpers.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
// Local Vite preview on port 4173. The standalone patch validates the locked
// Clarus path; with the independent academic module merged it exercises all four.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
const url="http://127.0.0.1:4173",executablePath=process.env.AURORA_CHROMIUM_PATH;
const isWebKit=process.env.AURORA_RESEARCH_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const clarus=LESSONS.find(l=>l.id==="y1_magia_10"),errors=[],external=[];
function inspect(page){
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
  page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
}
const snapshot=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function ready(page,room){
  await page.waitForFunction(room=>{
    const a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&window.__auroraDebug?.room===room&&document.querySelector("#todayAgenda li");
  },room,{timeout:90000,polling:100});
}
async function arrive(page,id,x,z){
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);},{x,z});
  await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});
}
const tapInteract=p=>p.locator("#touchInteract").tap();
const close=p=>p.locator("#dialogClose").tap();
async function completeClarus(page){
  await openPresentLesson(page,"y1_magia_10");
  for(let i=0;i<clarus.stages.length;i++){
    await page.waitForFunction(i=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(i),i);
    const s=clarus.stages[i];
    const actions=s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order;
    for(const id of actions)await tapLessonAction(page,id);
  }
  assert((await page.locator("#lessonBody").innerText()).includes("8/8"));
  await page.locator("#lessonDialog .lesson-close").first().tap();
  await arrive(page,"academic-return",-2.25,5.6);await tapInteract(page);await ready(page,"hall");
  await arrive(page,"exit",0,-10.8);await tapInteract(page);await ready(page,"court");await arrive(page,"research-medallion",0,-8.4);
}
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",acceptDownloads:true});
try{
  const page=await mobile.newPage();inspect(page);
  // Prior verified portrait mission and lessons 1–9 if the academic module is
  // present. No research action or rune is seeded. Clarus 10 always incomplete.
  const records=Object.fromEntries(LESSONS.filter(l=>l.id==="y1_historia_01"||(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<10)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
  await page.addInitScript(records=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:-1.5}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:{version:1,records},narrativeProgress:{version:1,guardian:{accepted:true,reported:true}}}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]}));
  },records);
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"court");
  await arrive(page,"elowen",0,-1.5);await tapInteract(page);
  assert((await page.locator("#dialogText").innerText()).includes("contextualizou"));await close(page);
  await tapInteract(page);assert(await page.locator("#narrativeChoices").isVisible());
  await page.locator('[data-research-answer="force"]').tap();
  assert((await snapshot(page)).narrativeProgress.research.authorized===false);
  await page.locator('[data-research-answer="survey"]').tap();
  assert((await page.locator("#dialogText").innerText()).includes("Autorização registrada"));await close(page);
  await arrive(page,"research-medallion",0,-8.4);
  assert(await page.evaluate(()=>window.__auroraDebug.scene.meshes.find(m=>m.name==="Runa física · Ael")?.isEnabled()));
  await page.keyboard.press("1");assert((await page.locator("#dialogText").innerText()).includes("Examine"));await close(page);
  await tapInteract(page);assert((await page.locator("#dialogText").innerText()).includes("dois traços"));await close(page);
  await page.waitForFunction(()=>document.querySelector("#touchInteract")?.textContent.includes("LUMEN"));
  await tapInteract(page);
  const warm=await page.evaluate(()=>window.__auroraDebug.getCastPresentation());assert.equal(warm.variant,"lumen");assert.equal(warm.target.x,-.48);assert.equal(warm.target.z,-8.4);
  assert((await page.locator("#dialogText").innerText()).includes("Runa Ael"));assert.equal(await page.locator("#storyDialog").getAttribute("data-tone"),"lumen");
  if(process.env.AURORA_MAGIC_SHOTS)await page.screenshot({path:process.env.AURORA_MAGIC_SHOTS+"/lumen-rune.png"});await close(page);
  await page.keyboard.press("1");assert((await page.locator("#dialogText").innerText()).includes("já registrado"));await close(page);
  await page.keyboard.press("2");assert((await page.locator("#dialogText").innerText()).includes("ainda não foi dominado"));assert.equal(await page.locator("#storyDialog").getAttribute("data-tone"),"blocked");await close(page);
  assert.deepEqual((await snapshot(page)).narrativeProgress.research.runes,["ael"]);
  if(clarus){
    await completeClarus(page);
    await page.waitForFunction(()=>document.querySelector("#touchInteract")?.textContent.includes("CLARUS"));
    await tapInteract(page);
    const cold=await page.evaluate(()=>window.__auroraDebug.getCastPresentation());assert.equal(cold.variant,"clarus");assert.equal(cold.target.x,.48);assert.equal(cold.target.z,-8.4);
    assert((await page.locator("#dialogText").innerText()).includes("Runa Lun"));assert.equal(await page.locator("#storyDialog").getAttribute("data-tone"),"clarus");
    if(process.env.AURORA_MAGIC_SHOTS)await page.screenshot({path:process.env.AURORA_MAGIC_SHOTS+"/clarus-rune.png"});await close(page);
    assert(await page.evaluate(()=>window.__auroraDebug.getClarusVisual().plays===1));
    await arrive(page,"portal",0,-10.8);await tapInteract(page);await ready(page,"hall");
    // Approach the visible moving ghost, not an invisible actor or static marker.
    await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(18,0,-39.5);d.collider.position.set(18,.86,-39.5);d.camera.target.set(18,1.05,-39.5);});
    await page.waitForFunction(()=>window.__auroraDebug.scene.transformNodes.find(n=>n.name==="Guardião da Casa Aurora")?.isEnabled());
    await page.evaluate(()=>{
      const d=window.__auroraDebug,g=d.scene.transformNodes.find(n=>n.name==="Guardião da Casa Aurora");
      d.player.position.set(g.position.x,0,g.position.z);d.collider.position.set(g.position.x,.86,g.position.z);d.camera.target.set(g.position.x,1.05,g.position.z);
    });
    await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="ghost_aurora");
    await tapInteract(page);assert((await page.locator("#dialogText").innerText()).includes("procure Mor"));await close(page);
    assert((await snapshot(page)).narrativeProgress.research.ghostConsulted);
    await arrive(page,"research-mor",-26.7,-40.8);await tapInteract(page);
    assert((await page.locator("#dialogText").innerText()).includes("Runa Mor"));await close(page);
    await arrive(page,"research-vor",25.8,-49.5);await tapInteract(page);
    assert((await page.locator("#dialogText").innerText()).includes("Runa Vor"));await close(page);
    assert.deepEqual((await snapshot(page)).narrativeProgress.research.runes,["ael","lun","mor","vor"]);
  }
  await page.locator("#todayToggle").tap();await page.locator("#narrativeAgenda button").tap();
  const j=page.locator("#narrativeDialog");
  assert((await j.innerText()).includes((clarus?"4":"1")+" / 10 runas efetivamente registradas"));
  assert.equal(await j.locator('[data-chapter-id="y1_ch02"]').getAttribute("data-state"),"complete");
  assert.equal(await j.locator('[data-chapter-id="y1_ch03"]').getAttribute("data-state"),clarus?"complete":"active");
  assert.equal(await j.locator('[data-chapter-id="y1_ch04"]').getAttribute("data-state"),clarus?"active":"locked");
  assert.equal(await j.locator('[data-mission-id="y1_ch04_night"]').getAttribute("data-state"),"locked");
  await page.locator("#narrativeClose").tap();await page.locator("#todayClose").tap();
  const after=await snapshot(page);assert(after.actionDay>=2);assert.equal(after.actionBlockIndex,clarus?2:0);
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,clarus?"hall":"court");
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
    await ready(target,clarus?"hall":"court");
    assert.deepEqual((await snapshot(target)).narrativeProgress,after.narrativeProgress);
    await target.locator("#compass").click();
    assert((await readVisibleOverview(target)).includes((clarus?"4":"1")+" / 10 runas registradas"));
  }finally{await desktop.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("RESEARCH_ELOWEN_MEDALLION_REAL_CASTS_GHOST_SAVE_PLANNED_NIGHT_PASS",clarus?"FULL_CLARUS_CHAIN":"PRE_CLARUS_LOCK",isWebKit?"WebKit":"Chromium");
}finally{await mobile.close();await browser.close();}
