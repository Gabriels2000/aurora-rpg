import {readVisibleOverview} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";import {readFile} from "node:fs/promises";import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {RESEARCH_RUNES,emptyResearch} from "./src/research-engine.js";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const executablePath=process.env.AURORA_CHROMIUM_PATH,browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:12,arrivalDayClosed:true,temporusBonded:true};
let lessonProgress=emptyLessonProgress(),academicAccess=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){const a=grantAcademicAccess(academicAccess,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(a.changed);academicAccess=a.progress;}
for(const l of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_herbologia_01","y1_herbologia_02","y1_caligrafia_runica_01"].includes(l.id)))for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const a=applyLessonAction(lessonProgress,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(a.ok);lessonProgress=a.progress;}
const story={...base,academicAccess,lessonProgress,narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true,night:"observed",seal:true}}};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1},{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
const errors=[],mobile={viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true};
const ready=(p,room)=>p.waitForFunction(room=>window.__auroraDebug?.room===room&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraDebug.paused,room,{timeout:90000});
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const move=async(p,id,x,z)=>{await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);},{x,z});await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});};
const tap=p=>p.locator("#touchInteract").tap(),close=p=>p.locator("#dialogClose").tap();
const context=await browser.newContext(mobile);
try{
 const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:-26.6,z:-37.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"hall");
 await move(p,"portrait",-26.6,-37.6);await tap(p);await p.locator("#catalogFieldNotes").tap();
 await p.locator('[data-catalog-answer="certainty"]').tap();assert(!(await saved(p)).narrativeProgress.fieldNotes);
 await p.locator('[data-catalog-answer="sources"]').tap();assert((await p.locator("#dialogText").innerText()).includes("Notas de procedência registradas"));
 assert.equal((await saved(p)).narrativeProgress.fieldNotes.catalog,true);await close(p);
 await tap(p);await p.locator("#catalogFieldNotes").tap();assert((await p.locator("#dialogText").innerText()).includes("já consta"));await close(p);
 // Use real door transitions before visiting the three existing greenhouse anchors.
 await move(p,"exit",0,-10.8);await tap(p);await ready(p,"court");
 await move(p,"garden-gate",9.5,10.85);await tap(p);await ready(p,"garden");
 await move(p,"greenhouse-2",0,-2.1);await tap(p);
 const note=await saved(p);assert.deepEqual(note.narrativeProgress.fieldNotes.greenhouses,["greenhouse-2"]); // main question remains uninterrupted
 assert(await p.locator("[data-botany-answer]").count()>0);await close(p);
 await move(p,"greenhouse-1",-15,-2.1);await tap(p);assert.equal((await saved(p)).narrativeProgress.fieldNotes.greenhouses.length,2);await close(p);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"garden");assert.equal((await saved(p)).narrativeProgress.fieldNotes.greenhouses.length,2);
 await move(p,"greenhouse-3",15,-2.1);await tap(p);assert.equal((await saved(p)).narrativeProgress.fieldNotes.greenhouses.length,3);await close(p);
 await tap(p);assert.equal((await saved(p)).narrativeProgress.fieldNotes.greenhouses.length,3);await close(p);
 const after=await saved(p);assert.deepEqual(after.narrativeProgress.research,story.narrativeProgress.research);assert.equal(after.actionBlockIndex,12);assert.deepEqual(after.academicAccess,academicAccess);
 await p.locator("#todayToggle").tap();await p.locator("#narrativeAgenda button").tap();
 for(const id of ["y1_ch02_catalog","y1_ch05_route"])assert.equal(await p.locator('[data-mission-id="'+id+'"]').getAttribute("data-state"),"complete");
 await p.locator("#narrativeClose").tap();await p.locator("#todayClose").tap();
 await p.locator("#compass").tap();assert((await readVisibleOverview(p)).includes("Notas de procedência"));await p.locator("#bookClose").tap();
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await download.path(),data=JSON.parse(await readFile(file,"utf8"));assert.deepEqual(data.records[1].narrativeProgress.fieldNotes,after.narrativeProgress.fieldNotes);
 const other=await browser.newContext(mobile),q=await other.newPage();q.on("pageerror",e=>errors.push(e.message));q.on("dialog",d=>d.accept());await q.goto(url,{waitUntil:"domcontentloaded"});await ready(q,"court");await q.locator("#journeyButton").tap();await Promise.all([q.waitForEvent("domcontentloaded"),q.locator("#saveFile").setInputFiles(file)]);await ready(q,"garden");assert.deepEqual((await saved(q)).narrativeProgress.fieldNotes,after.narrativeProgress.fieldNotes);
 assert.deepEqual(errors,[]);console.log("FIELD_NOTES_TWO_OPTIONAL_REAL_TOUCH_THREE_GREENHOUSES_MAIN_UNINTERRUPTED_PORTABLE_PASS");await other.close();
}finally{await browser.close();}
