import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {grantAcademicAccess,emptyAcademicAccess,ACADEMIC_ACCESS_EVENTS} from "./src/academic-access.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
const url="http://127.0.0.1:4173",executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=process.env.AURORA_RESEARCH_ENGINE==="webkit"?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const errors=[],external=[];
function inspect(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status());});}
const state={version:1,questStep:6,registration:5,selectedHouse:"Aurora",prepared:true,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
let access=emptyAcademicAccess();
for(const rule of ACADEMIC_ACCESS_EVENTS){const a=grantAcademicAccess(access,state,{sectorId:rule.source,actorId:rule.actor});assert(a.changed);access=a.progress;}
const records=Object.fromEntries(LESSONS.filter(l=>l.subjectId==="magia"||["y1_historia_01","y1_herbologia_01"].includes(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const fixture={...state,academicAccess:access,lessonProgress:{version:1,records},narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:["ael","lun","mor","vor"]}}};
const p=await context.newPage();inspect(p);
const ready=async(page,room)=>page.waitForFunction(room=>window.__auroraDebug?.room===room&&window.__auroraAssetStatus?.()?.protagonistLoaded&&window.__auroraDebug.frameCount>3&&!document.querySelector("#sceneTransition.is-active"),room,{timeout:90000,polling:100});
const arrive=async(page,id,x,z)=>{await page.evaluate(({x,z})=>{let d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);},{x,z});await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});};
const tap=()=>p.locator("#touchInteract").tap();
const close=()=>p.locator("#dialogClose").tap();
const msg=async(t)=>p.waitForFunction(t=>document.querySelector("#dialogText").textContent.includes(t),t,{timeout:30000,polling:100});
const snap=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function stairs(dest,fromHall=false){await arrive(p,fromHall?"grand-stairs":"academic-stairs",0,fromHall?-53.2:6.7);await tap();await p.locator('[data-academic-sector="'+dest+'"]').tap();await ready(p,dest);}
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
 await stairs("academic-floor-7");await arrive(p,"academic-info-atelie_de_runas_e_artes",-12.15,-8.6);await tap();console.log("Runic interaction",await p.locator("#dialogText").innerText());await p.locator("#lessonDialog").waitFor({state:"visible"});
 const runeLesson=LESSONS.find(l=>l.id==="y1_caligrafia_runica_01");
 for(const [i,s] of runeLesson.stages.entries()){
    if(s.type==="sequence"){assert(await p.locator(".magic-practice-svg").isVisible());assert.equal(await p.locator(".lesson-stage-track").getAttribute("aria-valuenow"),String(i));}
    if(i===3){await p.locator('[data-lesson-action="cross"]').tap();assert.equal(await p.locator("#lessonFeedback").getAttribute("data-tone"),"blocked");}
    for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order)await p.locator('[data-lesson-action="'+id+'"]').tap();
  }
 assert((await snap(p)).lessonProgress.records[runeLesson.id].stage===runeLesson.stages.length);assert(await p.locator(".lesson-mastery").isVisible());
 await p.locator("#lessonDialog .lesson-close").first().tap();
 await tap();await p.locator("#lessonDialog").waitFor({state:"visible"});
 assert((await p.locator("#lessonBody h3").innerText()).includes("Ael: luz"),"Runic instructor must offer next canonical lesson");
 await p.locator("#lessonDialog .lesson-close").first().tap();
 assert(!(await snap(p)).lessonProgress.records.y1_caligrafia_runica_02,"Opening the next lesson cannot grant mastery");
 await stairs("academic-floor-8");await collect(aer);
 await arrive(p,"academic-return",-2.25,5.6);await tap();await ready(p,"hall");
 await arrive(p,"exit",0,-10.8);await tap();await ready(p,"court");
 await arrive(p,"elowen",0,-1.5);await tap();await p.locator('[data-research-answer="force-seal"]').tap();assert(!(await snap(p)).narrativeProgress.research.reviewed);
 await p.locator('[data-research-answer="read-seal"]').tap();await msg("Leitura validada");await close();
 await tap();await p.locator('[data-research-answer="later-night"]').tap();await close();assert.equal((await snap(p)).actionBlockIndex,0);
 await tap();await p.locator('[data-research-answer="wait-night"]').tap();await close();assert.equal((await snap(p)).actionBlockIndex,12);assert((await p.locator("#scheduleChip").innerText()).includes("21:00"));assert((await p.evaluate(()=>window.__auroraDebug.scene.lights.filter(l=>l.isEnabled()).length))<=3,"Night event exceeded three active lights");
 await arrive(p,"research-medallion",0,-8.4);await tap();await msg("observação noturna está registrada");await close();
 await arrive(p,"portal",0,-10.8);await tap();await ready(p,"hall");await stairs("academic-basement",true);
 await arrive(p,"research-seal",0,-35);await tap();await msg("Primeiro selo aberto");await close();
 assert(!(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(-3.9,-35).blocked)));
 const after=await snap(p);assert.equal(after.actionBlockIndex,12);assert.equal(after.narrativeProgress.research.runes.length,10);assert.equal(after.narrativeProgress.research.reviewed,true);assert.equal(after.narrativeProgress.research.seal,true);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"academic-basement");
 assert.deepEqual((await snap(p)).narrativeProgress,after.narrativeProgress);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const desktop=await browser.newContext({viewport:{width:1280,height:720}});
 try{const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");await target.locator("#journeyButton").click();await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(await download.path())]);await ready(target,"academic-basement");assert.deepEqual((await snap(target)).narrativeProgress,after.narrativeProgress);}finally{await desktop.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("TEN_RUNES_REAL_SECTOR_CASTS_RUNIC_LESSON_REVIEW_NIGHT_SEAL_PORTABLE_SAVE_PASS");
}finally{await context.close();await browser.close();}
