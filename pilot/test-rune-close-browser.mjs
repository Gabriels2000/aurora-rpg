import {premiumCapture} from "./premium-capture.mjs";
import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {HERBOLOGY_ACTORS} from "./src/herbology-practice.js";
import {HISTORY_STUDY} from "./src/history-study.js";
import {POTION_ACTORS} from "./src/potion-lab.js";
import {TRANSFIG_EXERCISES} from "./src/transfiguration-practice.js";
import {ASTRONOMY_ACTORS} from "./src/astronomy-practice.js";
import {RHYTHM_ACTORS} from "./src/visual-rhythm-practice.js";
import {CREATURE_EXERCISES} from "./src/creature-study.js";
import {grantAcademicAccess,emptyAcademicAccess,ACADEMIC_ACCESS_EVENTS,academicStateFromSave} from "./src/academic-access.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
import {canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {TRANSLATION_SEQUENCE} from "./src/rune-translation.js";
import {FOUNDATION_LESSONS,FOUNDATION_QUESTIONS} from "./src/foundation-assessment.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=process.env.AURORA_RESEARCH_ENGINE==="webkit"?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const errors=[],external=[];
function inspect(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status());});}
const state={version:1,questStep:6,registration:5,selectedHouse:"Aurora",prepared:true,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
let access=emptyAcademicAccess();
for(const rule of ACADEMIC_ACCESS_EVENTS){const a=grantAcademicAccess(access,state,{sectorId:rule.source,actorId:rule.actor});assert(a.changed);access=a.progress;}
const records=Object.fromEntries(LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_herbologia_01"].includes(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const fixture={...state,academicAccess:access,lessonProgress:{version:1,records},narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:["ael","lun","mor","vor"]}}};
const p=await context.newPage();inspect(p);
const cdp=process.env.AURORA_RESEARCH_ENGINE==="webkit"?null:await context.newCDPSession(p);
const ready=async(page,room)=>page.waitForFunction(room=>window.__auroraDebug?.room===room&&window.__auroraAssetStatus?.()?.protagonistLoaded&&window.__auroraDebug.frameCount>3&&!document.querySelector("#sceneTransition.is-active"),room,{timeout:90000,polling:100});
const arrive=async(page,id,x,z)=>{await page.evaluate(({x,z})=>{let d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);},{x,z});await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});};
const tap=()=>p.locator("#touchInteract").tap();
const close=()=>p.locator("#dialogClose").tap();
const msg=async(t)=>p.waitForFunction(t=>document.querySelector("#dialogText").textContent.includes(t),t,{timeout:30000,polling:100});
const snap=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function stairs(dest,fromHall=false){await arrive(p,fromHall?"grand-stairs":"academic-stairs",0,fromHall?-53.2:6.7);await tap();await p.locator('[data-academic-sector="'+dest+'"]').tap();await ready(p,dest);}
async function walk(dx,dz,axis,limit,sign){
 if(!cdp)return; // WebKit compatibility path uses the checked actor interact fixtures.
 await waitMovementReady(p);
 const b=await p.locator("#touch").boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
 const v=await p.evaluate(({dx,dz})=>{const c=window.__auroraDebug.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {u:dx*f.z-dz*f.x,v:-dx*f.x-dz*f.z};},{dx,dz});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});
 try{
   await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:c.x+v.u*b.width*.35,y:c.y+v.v*b.height*.35,id:1}]});
   await p.waitForFunction(()=>window.__auroraDebug.activePointers.length===1&&Math.hypot(window.__auroraDebug.input.right,window.__auroraDebug.input.down)>.1,null,{timeout:5000});
   await p.waitForFunction(({axis,limit,sign})=>(window.__auroraDebug.player.position[axis]-limit)*sign>=0,{axis,limit,sign},{timeout:45000});
 }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 await p.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
}
const botanyAnswer=id=>p.locator('[data-botany-answer="'+id+'"]').tap();
const waitActor=id=>p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});
async function collect(r){await arrive(p,r.actor,r.x,r.z);assert(await p.evaluate(n=>window.__auroraDebug.scene.meshes.find(m=>m.name==="Runa física · "+n)?.isEnabled(),r.name));await tap();await msg("Runa "+r.name);await close();assert((await snap(p)).narrativeProgress.research.runes.includes(r.id));console.log("Collected",r.name); }
try{
 await p.addInitScript(f=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:0,z:0}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(f));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]}));},fixture);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"garden");
 await collect(RESEARCH_RUNES.find(r=>r.id==="syl"));
 await arrive(p,"garden-return",0,6.2);await tap();await ready(p,"court");
 await arrive(p,"portal",0,-10.8);await tap();await ready(p,"hall");
 await stairs("academic-floor-5",true);await collect(RESEARCH_RUNES.find(r=>r.id==="nym"));
 await stairs("academic-floor-3");await collect(RESEARCH_RUNES.find(r=>r.id==="thal"));
 await stairs("academic-floor-4");await collect(RESEARCH_RUNES.find(r=>r.id==="ignis"));
 await stairs("academic-floor-6");await collect(RESEARCH_RUNES.find(r=>r.id==="sol"));
 await stairs("academic-floor-8");const aer=RESEARCH_RUNES.find(r=>r.id==="aer");await arrive(p,aer.actor,aer.x,aer.z);await tap();await msg("fundamento acadêmico");await close();assert(!(await snap(p)).narrativeProgress.research.runes.includes("aer"));
 await stairs("academic-floor-7");await openPresentLesson(p,"y1_caligrafia_runica_01");
 const runeLesson=LESSONS.find(l=>l.id==="y1_caligrafia_runica_01");
 for(const [i,s] of runeLesson.stages.entries()){
    if(s.type==="sequence"){assert(await p.locator(".magic-practice-svg").isVisible());assert.equal(await p.locator(".lesson-stage-track").getAttribute("aria-valuenow"),String(i));}
    if(i===3){await p.locator('[data-lesson-action="cross"]').tap();assert.equal(await p.locator("#lessonFeedback").getAttribute("data-tone"),"blocked");}
    for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order)await tapLessonAction(p,id);
  }
 assert((await snap(p)).lessonProgress.records[runeLesson.id].stage===runeLesson.stages.length);assert(await p.locator(".lesson-mastery").isVisible());
 await p.locator("#lessonDialog .lesson-close").first().tap();
 await openPresentLesson(p,"y1_caligrafia_runica_02");
 assert((await p.locator("#lessonBody h3").innerText()).includes("Ael: luz"),"Runic instructor must offer next canonical lesson");
 await p.locator("#lessonDialog .lesson-close").first().tap();
 assert(!(await snap(p)).lessonProgress.records.y1_caligrafia_runica_02,"Opening the next lesson cannot grant mastery");
 await stairs("academic-floor-8");await collect(aer);
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");
 await arrive(p,"exit",0,-10.8);await tap();await ready(p,"court");
 await arrive(p,"elowen",0,-1.5);await tap();await p.locator('[data-research-answer="force-seal"]').tap();assert(!(await snap(p)).narrativeProgress.research.reviewed);
 await p.locator('[data-research-answer="read-seal"]').tap();await msg("Leitura validada");await close();
 const beforeNight=await snap(p);await tap();await p.locator('[data-research-answer="later-night"]').tap();await close();assert.equal((await snap(p)).actionBlockIndex,beforeNight.actionBlockIndex);
 await tap();await p.locator('[data-research-answer="wait-night"]').tap();await close();assert.equal((await snap(p)).actionBlockIndex,12);assert((await p.locator("#scheduleChip").innerText()).includes("21:00"));assert((await p.evaluate(()=>window.__auroraDebug.scene.lights.filter(l=>l.isEnabled()).length))<=3,"Night event exceeded three active lights");
 await arrive(p,"research-medallion",0,-8.4);await tap();await msg("observação noturna está registrada");await close();
 await arrive(p,"portal",0,-10.8);await tap();await ready(p,"hall");await stairs("academic-basement",true);
 await arrive(p,"research-seal",0,-35);await tap();await msg("Primeiro selo aberto");
 const sealCommitted=await snap(p);assert(sealCommitted.narrativeProgress.research.seal);
 await close();
 await p.waitForFunction(()=>window.__auroraDebug.getFirstSealRevealStatus()?.active,null,{timeout:20000});
 assert(await p.locator("#firstSealReveal").isVisible());
 await premiumCapture(p,"first-seal-reveal-real");
 await p.waitForFunction(()=>!window.__auroraDebug.getFirstSealRevealStatus()?.active,null,{timeout:20000});
 assert(!(await p.locator("#firstSealReveal").isVisible()));
 assert.deepEqual((await snap(p)).narrativeProgress.research,sealCommitted.narrativeProgress.research);
 await waitMovementReady(p);
 assert(!(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(-3.9,-35).blocked)));
 // The already opened seal and prior progress remain intact. The optional
 // second Herbology lesson is a real prerequisite of the subsequent new
 // chapter, but never a retroactive requirement for the live first seal.
 const sealBefore=(await snap(p)).narrativeProgress.research;
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");
 await arrive(p,"exit",0,-10.8);await tap();await ready(p,"court");
 await arrive(p,"garden-gate",9.5,10.85);await tap();await ready(p,"garden");
 await arrive(p,"greenhouse-2",0,-2.1);await tap();await msg("Partes de uma planta");assert(!(await snap(p)).narrativeProgress.botany);await close();
 await openPresentLesson(p,"y1_herbologia_02");
 const herb2=LESSONS.find(l=>l.id==="y1_herbologia_02");
 for(const [index,stage] of herb2.stages.entries()){
   if(index===7){
     assert(await p.locator('[data-physical-requirement="herbology"]').isVisible());await tapLessonAction(p,"herbology-world-return");if(await p.locator("#todayClose").isVisible())await p.locator("#todayClose").tap();
     for(const id of [HERBOLOGY_ACTORS.root,HERBOLOGY_ACTORS.stem,HERBOLOGY_ACTORS.leaf,HERBOLOGY_ACTORS.unknown,HERBOLOGY_ACTORS.record]){
       const actor=await p.evaluate(id=>window.__auroraDebug.getHerbologyPracticeStatus().actors.find(a=>a.id===id),id);assert(actor,id);await arrive(p,id,actor.x,actor.z);await tap();
       if(id===HERBOLOGY_ACTORS.record)await p.locator('[data-herbology-answer="unknown"]').tap();await close();
     }
     assert.equal((await snap(p)).lessonProgress.herbologyPractice.steps[1],5);await openPresentLesson(p,"y1_herbologia_02");
   }
   for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order)await tapLessonAction(p,id);
 }
 assert(await p.locator(".lesson-mastery").isVisible());await p.locator("#lessonDialog .lesson-close").first().tap();if(await p.locator("#todayClose").isVisible())await p.locator("#todayClose").tap();
 await arrive(p,"greenhouse-2",0,-2.1);await tap();await botanyAnswer("harvest");await msg("Ainda não");assert(!(await snap(p)).narrativeProgress.botany);
 await botanyAnswer("visible-parts");await msg("Observação registrada");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.botany.evidence,["observe-herbs"]);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"garden");await waitActor("greenhouse-2");
 assert.deepEqual((await snap(p)).narrativeProgress.botany.evidence,["observe-herbs"]);
 await tap();await msg("Estufa de Coleções");await close();
 if(cdp){await walk(0,1,"z",4.4,1);await walk(1,0,"x",14.7,1);await walk(0,-1,"z",-1.4,-1);await waitActor("greenhouse-3");}else await arrive(p,"greenhouse-3",15,-2.1);
 await tap();await botanyAnswer("magical-cause");await msg("Ainda não");await botanyAnswer("compare-visible");await msg("Comparação registrada");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.botany.evidence,["observe-herbs","compare-collection"]);
 if(cdp){await walk(0,1,"z",4.4,1);await walk(-1,0,"x",.15,-1);await walk(0,-1,"z",-1.4,-1);await waitActor("greenhouse-2");}else await arrive(p,"greenhouse-2",0,-2.1);
 await tap();await botanyAnswer("prove-power");await msg("Ainda não");await botanyAnswer("verified-context");await msg("Pista verificada");await close();
 const botany=(await snap(p)).narrativeProgress.botany;
 assert.deepEqual(botany.evidence,["observe-herbs","compare-collection","verify-syl"]);assert.deepEqual((await snap(p)).narrativeProgress.research,sealBefore);
 await tap();await msg("Nenhuma recompensa adicional");await close();assert.deepEqual((await snap(p)).narrativeProgress.botany,botany);
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 assert.equal(await p.locator('[data-chapter-id="y1_ch05"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-chapter-id="y1_ch06"]').getAttribute("data-state"),"active");
 assert.equal(await p.locator("[data-botany-note=recorded]").count(),3);
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 await arrive(p,"garden-return",0,6.2);await tap();await ready(p,"court");
 await arrive(p,"portal",0,-10.8);await tap();await ready(p,"hall");await stairs("academic-floor-6",true);
 await arrive(p,"academic-info-sala_de_estudo_silencioso",-12.15,-8.6);await tap();await msg("Tradição oral e registro");assert(!(await snap(p)).narrativeProgress.historyInvestigation);await close();
 await openPresentLesson(p,"y1_historia_02");
 assert((await p.locator("#lessonBody h3").innerText()).includes("Tradição oral e registro"));
 const history2=LESSONS.find(l=>l.id==="y1_historia_02");
 for(const [index,stage] of history2.stages.entries()){
   if(index===7){
     assert(await p.locator('[data-physical-requirement="history-study"]').isVisible());await tapLessonAction(p,"history-study-return");
     if(await p.locator("#todayPanel").isVisible())await p.locator("#todayClose").tap();
     const actors=await p.evaluate(()=>window.__auroraDebug.getHistoryStudyStatus().actors);assert.equal(actors.length,4);
     for(const actor of actors){await arrive(p,actor.id,actor.x,actor.z);await tap();if(actor.id===actors[3].id)await p.locator('[data-history-study-answer="'+HISTORY_STUDY[1].correct+'"]').tap();await close();}
     assert.equal((await snap(p)).lessonProgress.historyStudy.verified[1],true);
     await openPresentLesson(p,"y1_historia_02");
   }
   for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order)await tapLessonAction(p,id);
 }
 assert(await p.locator(".lesson-mastery").isVisible());await p.locator("#lessonDialog .lesson-close").first().tap();if(await p.locator("#todayPanel").isVisible())await p.locator("#todayClose").tap();
 const historyAnswer=id=>p.locator('[data-history-answer="'+id+'"]').tap();
 await arrive(p,"academic-info-sala_de_estudo_silencioso",-12.15,-8.6);await tap();await historyAnswer("force-archive");await msg("Ainda não");await historyAnswer("index-sources");await msg("Consulta preparada");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.historyInvestigation.evidence,["consult-index"]);
 await arrive(p,"academic-link-academic-library-mezzanine",0,-35);await tap();await ready(p,"academic-library-mezzanine");
 await arrive(p,"academic-info-mezanino_leitura",0,-8.5);await tap();await msg("Folha dos primeiros arquitetos");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.historyInvestigation.evidence,["consult-index"]);
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"academic-floor-6");
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");
 await arrive(p,"discovery-archivists-chest",27.6,-46.6);await tap();await msg("Folha dos primeiros arquitetos");await close();
 await stairs("academic-floor-6",true);
 await arrive(p,"academic-link-academic-library-mezzanine",0,-35);await tap();await ready(p,"academic-library-mezzanine");
 await arrive(p,"academic-info-mezanino_leitura",0,-8.5);await tap();await historyAnswer("three-names");await msg("Ainda não");await historyAnswer("separate-evidence");await msg("Comparação registrada");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.historyInvestigation.evidence,["consult-index","compare-documents"]);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-library-mezzanine");
 assert.deepEqual((await snap(p)).narrativeProgress.historyInvestigation.evidence,["consult-index","compare-documents"]);
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"academic-floor-6");
 await arrive(p,"academic-info-biblioteca_central",0,-37.4);await tap();await historyAnswer("prove-future");await msg("Ainda não");await historyAnswer("context-only");await msg("Anotação verificada");await close();
 const historyRecord=(await snap(p)).narrativeProgress.historyInvestigation;
 assert.deepEqual(historyRecord.evidence,["consult-index","compare-documents","verify-note"]);assert.deepEqual((await snap(p)).narrativeProgress.research,sealBefore);
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 assert.equal(await p.locator('[data-chapter-id="y1_ch06"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-chapter-id="y1_ch07"]').getAttribute("data-state"),"active");
 assert.equal(await p.locator("[data-history-note=recorded]").count(),3);
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 console.log("HISTORY_WORLD_ACTORS_REAL_PAGE_COLLECTION_SOURCE_COMPARISON_CHAPTER6_PASS");
 await stairs("academic-floor-7");await arrive(p,"academic-info-atelie_de_runas_e_artes",-12.15,-8.6);
 for(const id of ["y1_caligrafia_runica_02","y1_caligrafia_runica_03"]){
   await openPresentLesson(p,id);
   const lesson=LESSONS.find(l=>l.id===id);
   assert((await p.locator("#lessonBody h3").innerText()).includes(lesson.title));
   for(const stage of lesson.stages){
     if(stage.simulation)assert(await p.locator(".magic-practice-svg").isVisible());
     for(const option of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order)await tapLessonAction(p,option);
   }
   assert(await p.locator(".lesson-mastery").isVisible());await p.locator("#lessonDialog .lesson-close").first().tap();
 }
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");
 const vor=RESEARCH_RUNES.find(r=>r.id==="vor");await arrive(p,vor.actor,vor.x,vor.z);
 await p.waitForFunction(()=>document.getElementById("touchInteract").textContent.includes("LUMEN"));
 await tap();await msg("Lumen revela as duas hastes");await close();assert.deepEqual((await snap(p)).narrativeProgress.runicReview,{version:1,observed:true,verified:false});
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"hall");await waitActor(vor.actor);
 await tap();await p.locator('[data-runic-answer="active-protection"]').tap();await msg("Ainda não");
 await p.locator('[data-runic-answer="vor-context"]').tap();await msg("Inscrição legível");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.runicReview,{version:1,observed:true,verified:true});assert.deepEqual((await snap(p)).narrativeProgress.research,sealBefore);
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 assert.equal(await p.locator('[data-chapter-id="y1_ch07"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-chapter-id="y1_ch08"]').getAttribute("data-state"),"active");
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 console.log("VOR_REVIEW_CONTEXTUAL_LUMEN_REAL_TOUCH_RELOAD_CHAPTER7_PASS");
 await stairs("academic-floor-7",true);await arrive(p,"academic-info-atelie_de_runas_e_artes",-12.15,-8.6);await tap();
 for(const [idx,id] of TRANSLATION_SEQUENCE.entries()){
   const glyph=p.locator("[data-translation-glyph]");
   assert.equal(await glyph.getAttribute("data-translation-glyph"),String(idx+1));assert.equal(await glyph.locator("line").count(),RESEARCH_RUNES.find(r=>r.id===id).strokes.length);
   if(idx===0){await p.locator('[data-translation-answer]').filter({hasNotText:RESEARCH_RUNES.find(r=>r.id===id).meaning}).first().tap();await msg("Ainda não");assert(!(await snap(p)).narrativeProgress.translation);}
   await p.locator('[data-translation-answer="'+id+'"]').tap();
   assert.deepEqual((await snap(p)).narrativeProgress.translation.solved,TRANSLATION_SEQUENCE.slice(0,idx+1));
   if(idx===4){
     await close();await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-floor-7");await waitActor("academic-info-atelie_de_runas_e_artes");await tap();
   }
 }
 await msg("Leitura conferida");await close();
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 assert.equal(await p.locator('[data-chapter-id="y1_ch08"]').getAttribute("data-state"),"complete");assert.equal(await p.locator('[data-chapter-id="y1_ch09"]').getAttribute("data-state"),"active");
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 console.log("TEN_ACTUAL_GLYPHS_VISUAL_MATCHING_WRONG_ANSWER_RELOAD_CHAPTER8_PASS");
 await stairs("academic-basement");await arrive(p,"academic-info-subsolo_autorizado",12.15,-8.6);await tap();
 const castleAnswer=id=>p.locator('[data-castle-answer="'+id+'"]').tap();
 await castleAnswer("contrafortes");await msg("Ainda não");await castleAnswer("corridor");await msg("Rota registrada");await close();
 await arrive(p,"research-seal",0,-35);await tap();await castleAnswer("automatic");await msg("Ainda não");await castleAnswer("safe-entry");await msg("Entrada identificada");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.castleReview.evidence,["service-route","entrance-inspected"]);
 await arrive(p,"academic-info-altar_dos_oito_selos",12.15,-35);await tap();await castleAnswer("all-open");await msg("Ainda não");await castleAnswer("one-open");await msg("O limite da Câmara");await close();
 // Existing sealed advanced area and entire research record remain unchanged.
 // The locked doorway must be solid. A coordinate deep inside a closed
 // room can be geometrically walkable, but save restoration must reject it.
 assert(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(3.9,-21.8).blocked));
 const currentWallet=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")));
 assert(!canRestoreAcademicPosition("academic-basement",12.15,-21.8,academicStateFromSave(await snap(p),currentWallet)));
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");await arrive(p,"exit",0,-10.8);await tap();await ready(p,"court");
 await arrive(p,"elowen",0,-1.5);await tap();await castleAnswer("all-mastery");await msg("Ainda não");await castleAnswer("confirmed-report");await msg("Relato confirmado");await close();
 assert.deepEqual((await snap(p)).narrativeProgress.research,sealBefore);assert.deepEqual((await snap(p)).narrativeProgress.castleReview.evidence,["service-route","entrance-inspected","altar-inspected","report-confirmed"]);
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 for(const id of ["y1_ch09","y1_ch10","y1_ch11"])assert.equal(await p.locator('[data-chapter-id="'+id+'"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-chapter-id="y1_ch12"]').getAttribute("data-state"),"active");assert.equal(await p.locator("[data-castle-note=recorded]").count(),4);
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 await arrive(p,"portal",0,-10.8);await tap();await ready(p,"hall");await stairs("academic-basement",true);
 console.log("AUTHORIZED_ROUTE_ACTUAL_ALTAR_ELOWEN_REPORT_CHAPTERS9_10_11_PASS");
 await stairs("academic-floor-2");
 await arrive(p,"academic-info-coordenacao_academica",12.15,-21.8);await tap();await msg("Avaliação parcial de fundamentos");assert(!(await snap(p)).narrativeProgress.foundationAssessment);await close();
 // Complete the newly required physical prerequisites within this same save,
 // using the actual sector doors, world actors, interactions and assessment.
 // Existing position fixtures identify lawful approaches; no receipt is injected.
 const physicalFoundation={
   y1_pocoes_01:{kind:"potion",returnAction:"potion-lab-return",sector:"academic-floor-5",status:"getPotionLabStatus",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge]},
   y1_transfiguracao_01:{kind:"transfiguration",returnAction:"transfiguration-lab-return",sector:"academic-floor-4",status:"getTransfigurationLabStatus",actions:TRANSFIG_EXERCISES[0].actions},
   y1_astronomia_01:{kind:"astronomy",returnAction:"astronomy-world-return",sector:"academic-floor-8",status:"getAstronomyPracticeStatus",actions:[ASTRONOMY_ACTORS.point,ASTRONOMY_ACTORS.reference,ASTRONOMY_ACTORS.chart,ASTRONOMY_ACTORS.return]},
   y1_musica_arcana_01:{kind:"visual-rhythm",returnAction:"visual-rhythm-return",sector:"academic-floor-7",status:"getVisualRhythmStatus"},
   y1_criaturas_intro_01:{kind:"creature-study",returnAction:"creature-study-return",sector:"academic-floor-6",status:"getCreatureStudyStatus"}
 };
 async function foundationPhysical(id){
   const rule=physicalFoundation[id];assert(rule,id);assert(await p.locator('[data-physical-requirement="'+rule.kind+'"]').isVisible());
   await tapLessonAction(p,rule.returnAction);if(await p.locator("#todayPanel").isVisible())await p.locator("#todayClose").tap();
   if((await p.evaluate(()=>window.__auroraDebug.room))!==rule.sector)await stairs(rule.sector);await waitMovementReady(p);
   const view=()=>p.evaluate(key=>window.__auroraDebug[key](),rule.status);
   async function act(actorId,answer=null){const a=(await view()).actors.find(v=>v.id===actorId);assert(a,actorId);await arrive(p,actorId,a.x,a.z);await tap();await p.locator("#dialogClose").waitFor({state:"visible"});if(answer)await p.locator('[data-creature-study-answer="'+answer+'"]').tap();
     if(rule.kind==="potion")await p.waitForFunction(()=>!window.__auroraDebug.getPotionLabStatus().pouring,undefined,{timeout:15000});
     if(rule.kind==="transfiguration")await p.waitForFunction(()=>!window.__auroraDebug.getTransfigurationLabStatus().active,undefined,{timeout:15000});
     await close();}
   if(rule.kind==="visual-rhythm"){
     for(let n=0;n<20;n++){const v=(await view()).practice;if(v.done)break;await act(RHYTHM_ACTORS[v.next]);}
     assert((await view()).practice.done);
   }else if(rule.kind==="creature-study"){
     const ex=CREATURE_EXERCISES[0];let records=0;for(const key of ex.route){const actor=(await view()).actors.find(a=>a.key===key);assert(actor,key);await act(actor.id,key==="record"?ex.answers[records++][0]:null);}assert((await view()).practice.done);
   }else for(const actorId of rule.actions)await act(actorId);
   const pr=(await snap(p)).lessonProgress;
   if(rule.kind==="potion")assert.equal(pr.potionPractice.step,6);
   if(rule.kind==="transfiguration")assert.equal(pr.transfigurationPractice.steps[0],rule.actions.length);
   if(rule.kind==="astronomy")assert.equal(pr.astronomyPractice.steps[0],4);
   await openPresentLesson(p,id);
 }
 const savedLessons=(await snap(p)).lessonProgress.records;
 const needed=FOUNDATION_LESSONS.map(([id])=>id).filter(id=>savedLessons[id]?.stage!==8);
 for(const [j,id] of needed.entries()){
   await openPresentLesson(p,id);
   const l=LESSONS.find(x=>x.id===id);
   for(const [index,stage] of l.stages.entries()){
     if(index===7&&physicalFoundation[id])await foundationPhysical(id);
     for(const option of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order)await tapLessonAction(p,option);
   }
   assert(await p.locator(".lesson-mastery").isVisible());
 }
 await p.locator("#lessonDialog .lesson-close").first().tap();await stairs("academic-floor-2");await arrive(p,"academic-info-coordenacao_academica",12.15,-21.8);
 await waitActor("academic-info-coordenacao_academica");await tap();
 const examAnswer=id=>p.locator('[data-assessment-answer="'+id+'"]').tap();
 for(const [idx,question] of FOUNDATION_QUESTIONS.entries()){
   const wrong=question.choices.find(x=>x.id!==question.order[0]);await examAnswer(wrong.id);await msg("Ainda não");
   assert.equal((await snap(p)).narrativeProgress.foundationAssessment.answers.length,idx);
   if(question.glyph)assert.equal(await p.locator("[data-assessment-glyph] line").count(),question.glyph.length);
   for(const [i,id] of question.order.entries()){
     await examAnswer(id);
     if(idx===0&&i===0){await close();await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-floor-2");await waitActor("academic-info-coordenacao_academica");await tap();assert.equal((await snap(p)).narrativeProgress.foundationAssessment.step,1);}
   }
 }
 await msg("Avaliação parcial concluída");await close();await tap();await examAnswer("full-year");await msg("Ainda não");await examAnswer("foundation-report");await msg("Relatório de fundamentos registrado");await close();
 assert.equal((await snap(p)).narrativeProgress.foundationAssessment.reported,true);assert((await snap(p)).calendarProgress.archivedNight);assert.deepEqual((await snap(p)).narrativeProgress.research,sealBefore);
 await p.locator("#todayToggle").tap();await p.locator("[data-open-narrative='narrativeAgenda']").tap();
 assert.equal(await p.locator('[data-mission-id="y1_ch12_assessment"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-mission-id="y1_ch12_report"]').getAttribute("data-state"),"complete");
 assert.equal(await p.locator('[data-mission-id="y1_ch12_departure"]').getAttribute("data-state"),"available");
 assert.equal(await p.locator('[data-chapter-id="y1_ch12"]').getAttribute("data-state"),"active");
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();await stairs("academic-basement");
 console.log("NINE_TAUGHT_FOUNDATIONS_PARTIAL_ASSESSMENT_TOUCH_RESUME_REPORT_NO_YEAR_ADVANCE_PASS");

 await arrive(p,"research-seal",0,-35);await tap();await msg("Primeiro selo já aberto");await close();
 console.log("BOTANY_WORLD_ACTORS_ORDERED_EVIDENCE_WRONG_ANSWERS_REAL_BRIDGES_AND_LEGACY_SEAL_PASS",cdp?"Chromium touch":"WebKit actor fixtures");
 const after=await snap(p);assert(after.calendarProgress.archivedNight&&after.actionBlockIndex<12);assert.equal(after.narrativeProgress.research.runes.length,10);assert.equal(after.narrativeProgress.research.reviewed,true);assert.equal(after.narrativeProgress.research.seal,true);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-basement");
 assert.deepEqual((await snap(p)).narrativeProgress,after.narrativeProgress);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const desktop=await browser.newContext({viewport:{width:1280,height:720}});
 try{const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");await target.locator("#journeyButton").click();await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(await download.path())]);await ready(target,"academic-basement");assert.deepEqual((await snap(target)).narrativeProgress,after.narrativeProgress);}finally{await desktop.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("TEN_RUNES_REAL_SECTOR_CASTS_RUNIC_LESSON_REVIEW_NIGHT_SEAL_PORTABLE_SAVE_PASS");
}finally{await context.close();await browser.close();}
