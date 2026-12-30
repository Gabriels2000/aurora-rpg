import {verifiedPotionCheckpoint,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
// Run against local Vite preview on port 4173; optional installed Chromium path.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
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
const tap=(p,id)=>tapLessonAction(p,id);
async function stage(page,n){await page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);}
async function open(page,id){
  await page.locator("#todayToggle").tap();await page.locator("#lessonOpen").tap();
  await page.locator("#lessonDialog [data-lesson-id='"+id+"']").tap();
}
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",acceptDownloads:true});
try{
  const page=await mobile.newPage();inspect(page);
  // Isolated prior physical practice replay; no completed lessons in fixture.
  await page.addInitScript(({physical,access})=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:physical}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
  },{physical:verifiedPotionCheckpoint(),access:potionAcademicAccess});
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");
  await page.locator("#todayToggle").tap();await page.locator("#lessonOpen").tap();
  for(const l of LESSONS.filter(l=>l.id.endsWith("_02")&&l.subjectId!=="magia")){
    assert(await page.locator("#lessonDialog [data-lesson-id='"+l.id+"']").isDisabled(),"Follow-on lesson must be locked");
  }
  await page.locator("#lessonDialog [data-lesson-id='y1_magia_01']").tap();await stage(page,0);
  assert((await page.locator("#lessonBody").innerText()).includes("Celestine Arvand"));
  await tap(page,"continue");await stage(page,1);
  await tap(page,"continue");await stage(page,2);
  await tap(page,"continue");await stage(page,3);
  await tap(page,"cast");assert((await page.locator("#lessonFeedback").innerText()).includes("Ainda não"));
  await stage(page,3);
  assert.equal((await snapshot(page)).lessonProgress.records.y1_magia_01.mistakes,1);
  await tap(page,"inspect");await tap(page,"target");
  assert.equal((await snapshot(page)).lessonProgress.records.y1_magia_01.step,2);
  // A reload resumes precisely at the unfinished practical step.
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  await open(page,"y1_magia_01");await stage(page,3);
  assert((await page.locator(".lesson-field").innerText()).includes("2 / 3"));
  await tap(page,"cast");await stage(page,4);
  await tap(page,"inspect");await tap(page,"target");await tap(page,"cast");await stage(page,5);
  await tap(page,"continue");await stage(page,6);await tap(page,"continue");await stage(page,7);
  await tap(page,"cancel");await tap(page,"reinspect");await tap(page,"retarget");await tap(page,"cast");
  assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
  await tap(page,"back");await page.locator("#lessonDialog [data-lesson-id='y1_historia_01']").tap();
  assert((await page.locator("#lessonBody").innerText()).includes("Magnus Everhart"));
  for(let n=0;n<3;n++){await stage(page,n);await tap(page,"continue");}
  await stage(page,3);await tap(page,"comment");await stage(page,3);
  assert((await page.locator("#lessonFeedback").innerText()).includes("secundária"));
  await tap(page,"register");await stage(page,4);await tap(page,"dated");await stage(page,5);
  await tap(page,"continue");await stage(page,6);await tap(page,"continue");await stage(page,7);await tap(page,"compare");
  assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
  // Poções: use the simulated mixing bench, then resume the partially
  // completed order after reload instead of restarting or granting mastery.
  await tap(page,"back");await page.locator("#lessonDialog [data-lesson-id='y1_pocoes_01']").tap();
  assert((await page.locator("#lessonBody").innerText()).includes("Dorian Ashcombe"));
  await stage(page,3);assert(await page.locator('.lesson-workbench[data-kind="potion"]').count());
  await tap(page,"bruma");await stage(page,3);
  assert((await page.locator("#lessonFeedback").innerText()).includes("depois da base"));
  await tap(page,"check");
  assert.equal((await snapshot(page)).lessonProgress.records.y1_pocoes_01.step,1);
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  await open(page,"y1_pocoes_01");await stage(page,3);
  assert((await page.locator(".lesson-workbench").innerText()).includes("1 / 4"));
  for(const id of ["orvalina","bruma","verify"])await tap(page,id);
  await stage(page,4);await tap(page,"decor");await stage(page,4);
  for(const id of ["check","orvalina","bruma","verify"])await tap(page,id);
  await stage(page,5);await tap(page,"continue");await stage(page,6);await tap(page,"continue");
  await stage(page,7);assert(await page.locator('.lesson-workbench[data-warning="true"]').count());
  await tap(page,"extra");await stage(page,7);
  for(const id of ["pause","report","resume"])await tap(page,id);
  assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
  console.log("POTIONS_SAFE_FICTIONAL_MIX_ORDER_AND_WARNING_PASS");

  // Transfiguração: reversible pattern sequence, an independent second
  // pattern and a responsible response to an unstable result.
  await tap(page,"back");await page.locator("#lessonDialog [data-lesson-id='y1_transfiguracao_01']").tap();
  assert((await page.locator("#lessonBody").innerText()).includes("Eveline Thorne"));
  for(let n=0;n<3;n++){await stage(page,n);await tap(page,"continue");}
  await stage(page,3);assert((await page.locator('.lesson-workbench[data-kind="transform"]').innerText()).includes("quadrado"));
  await tap(page,"apply");await stage(page,3);
  await tap(page,"identify");await tap(page,"model");await tap(page,"apply");
  assert((await page.locator(".lesson-workbench").innerText()).includes("Forma transformada"));
  await tap(page,"restore");await stage(page,4);
  await tap(page,"living");await stage(page,4);
  for(const id of ["identify","model","apply","restore"])await tap(page,id);
  await stage(page,5);await tap(page,"continue");await stage(page,6);await tap(page,"continue");
  await stage(page,7);await tap(page,"force");await stage(page,7);
  for(const id of ["stop","undo","report"])await tap(page,id);
  assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
  console.log("TRANSFIGURATION_REVERSIBLE_PATTERNS_AND_LIMITS_PASS");

  // Herbologia: identify a model from two cues, match its care instructions,
  // and stop safely when the label is missing. No real harvesting is implied.
  await tap(page,"back");await page.locator("#lessonDialog [data-lesson-id='y1_herbologia_01']").tap();
  assert((await page.locator("#lessonBody").innerText()).includes("Lysandra Florent"));
  for(let n=0;n<3;n++){await stage(page,n);await tap(page,"continue");}
  await stage(page,3);assert((await page.locator('.lesson-workbench[data-kind="plant"]').innerText()).includes("selo de gota"));
  await tap(page,"brumavinco");await stage(page,3);await tap(page,"lumifolha");await stage(page,4);
  await tap(page,"trayG");await stage(page,4);
  for(const id of ["identify","tag","trayS","record"])await tap(page,id);
  await stage(page,5);await tap(page,"continue");await stage(page,6);await tap(page,"continue");
  await stage(page,7);await tap(page,"plant");await stage(page,7);
  for(const id of ["inspect","hold","alert"])await tap(page,id);
  assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
  console.log("HERBOLOGY_IDENTIFICATION_CARE_AND_LABEL_SAFETY_PASS");

  // Canonical continuation: complete the exact required prerequisite and
  // progress each follow-on through the real touch interface, including a
  // wrong answer, a persistent mid-exercise reload and a portable transfer.
  const newIds=["y1_pocoes_02","y1_transfiguracao_02","y1_historia_02","y1_herbologia_02","y1_caligrafia_runica_01","y1_caligrafia_runica_02","y1_caligrafia_runica_03","y1_astronomia_01","y1_musica_arcana_01","y1_criaturas_intro_01","y1_pocoes_03","y1_transfiguracao_03","y1_historia_03","y1_herbologia_03","y1_astronomia_02","y1_musica_arcana_02","y1_criaturas_intro_02","y1_caligrafia_runica_04"];
  for(const id of newIds){
    const lesson=LESSONS.find(l=>l.id===id);
    await tap(page,"back");
    const button=page.locator("#lessonDialog [data-lesson-id='"+id+"']");
    assert(await button.isEnabled(),id+" did not unlock after legitimate prerequisite");
    await button.tap();
    for(const [n,s] of lesson.stages.entries()){
      await stage(page,n);
      if(s.type==="dialogue"){await tap(page,"continue");continue;}
      if(s.simulation)assert(await page.locator(".magic-practice-svg").isVisible(),"Visual exercise diagram required");
      const correct=s.type==="choice"?[s.correct]:s.order;
      const wrong=s.options.find(o=>o.id!==correct[0]);
      await tap(page,wrong.id);await stage(page,n);
      assert.equal(await page.locator("#lessonFeedback").getAttribute("data-tone"),"blocked");
      for(const [i,action] of correct.entries()){
        await tap(page,action);
        if(id==="y1_pocoes_02"&&n===3&&i===0){
          assert.equal((await snapshot(page)).lessonProgress.records[id].step,1);
          await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");await open(page,id);await stage(page,n);
          assert.equal(await page.locator(".lesson-workbench").getAttribute("data-step"),"1");
        }
      }
    }
    assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));
    assert.equal((await snapshot(page)).lessonProgress.records[id].stage,8);
    console.log("Y1_CONTINUATION_TOUCH_COMPLETE",id);
  }

  // Closing dialogue never changes the date or grants unstated rewards.
  const after=await snapshot(page);
  assert.equal(after.actionDay,2);assert.equal(after.actionBlockIndex,0);
  assert.equal(after.lessonProgress.records.y1_magia_01.stage,8);
  assert.equal(after.lessonProgress.records.y1_historia_01.stage,8);
  for(const id of ["y1_pocoes_01","y1_transfiguracao_01","y1_herbologia_01"]){
    assert.equal(after.lessonProgress.records[id].stage,8);assert(after.lessonProgress.records[id].mistakes>=1);
  }
  await page.locator("#lessonDialog .lesson-close").first().tap();await page.locator("#todayClose").tap();
  await page.locator("#compass").tap();
  const journal=await page.locator("#bookPages").innerText();
  for(const topic of ["A segurança no uso da magia","Como estudar fontes mágicas","Regras do laboratório e segurança","Limites e responsabilidade","Regras de segurança na estufa"])assert(journal.includes(topic));
  await page.locator("#bookClose").tap();await page.locator("#journeyButton").tap();
  const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
  const file=await download.path();
  const desktop=await browser.newContext({viewport:{width:1280,height:720}});
  try{
    const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());
    await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
    await target.locator("#todayToggle").click();assert(await target.locator("#lessonOpen").isDisabled());
    await target.locator("#todayClose").click();await target.locator("#journeyButton").click();
    await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(file)]);
    await ready(target,"hall");
    assert.deepEqual((await snapshot(target)).lessonProgress,after.lessonProgress);
    await target.locator("#todayToggle").click();
    assert((await target.locator("#lessonSummary").innerText()).includes("23 / "+LESSONS.length));
    await target.locator("#lessonOpen").click();
    const list=await target.locator("#lessonBody").innerText();
    assert(list.includes("Concluída")&&list.includes("Magia")&&list.includes("História")&&list.includes("Poções")&&list.includes("Transfiguração")&&list.includes("Herbologia"));
    await target.locator("#lessonDialog [data-lesson-id='y1_magia_01']").click();
    assert((await target.locator("#lessonBody").innerText()).includes("Domínio registrado"));
    assert.deepEqual((await snapshot(target)).lessonProgress,after.lessonProgress);
  }finally{await desktop.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("LESSON_TEACHER_DIALOGUE_PRACTICE_QA_TOUCH_RELOAD_PORTABLE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await mobile.close();await browser.close();}
