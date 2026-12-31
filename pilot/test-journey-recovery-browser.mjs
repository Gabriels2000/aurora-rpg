// Local recovery and import rejection in the actual preview UI, with no remote writes.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {RESEARCH_RUNES,emptyResearch} from "./src/research-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,housingWing:"masculina",temporusBonded:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
let access=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){const a=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(a.changed);access=a.progress;}
let lessons=emptyLessonProgress();
for(const l of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_herbologia_01","y1_caligrafia_runica_01"].includes(l.id))){
 for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const a=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(a.ok);lessons=a.progress;
 }
}
const enrolled={...base,academicAccess:access,lessonProgress:lessons};
const fullNight={...enrolled,actionBlockIndex:12,narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true,night:"observed",seal:true}}};
const sealState=academicStateFromSave(fullNight,wallet),room=academicPlan("academic-basement",sealState).rooms.find(r=>r.id==="camara_da_primeira_luz");
assert(!room.locked);
const [sealX,sealZ]=[[room.x,room.z],[room.x+1,room.z],[room.x,room.z+1]].find(([x,z])=>!academicBlocked("academic-basement",x,z,sealState));
const errors=[];
function watch(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});}
const snapshot=p=>p.evaluate(()=>({room:window.__auroraDebug.room,x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))}));
function expectPos(s,room,x,z){assert.equal(s.room,room);assert(Math.abs(s.x-x)<.12&&Math.abs(s.z-z)<.12,JSON.stringify({s:{room:s.room,x:s.x,z:s.z},expected:{room,x,z}}));}
async function caseRun(label,position,story,expected,check){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 try{
  const p=await context.newPage();watch(p);
  await p.addInitScript(({position,story,wallet})=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,...position}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));
  },{position,story,wallet});
  await p.goto(url,{waitUntil:"domcontentloaded"});
  await p.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>4&&(!room.startsWith("academic-")||d.getSectorStatus().activeSectorId===room);},expected.room,{timeout:90000,polling:100});
  await p.waitForFunction(expected=>{const d=window.__auroraDebug;return Math.hypot(d.player.position.x-expected.x,d.player.position.z-expected.z)<.12;},expected,{timeout:15000,polling:100});
  await p.evaluate(()=>window.__auroraDebug.saveStory());
  const s=await snapshot(p);expectPos(s,expected.room,expected.x,expected.z);
  assert.equal(s.story.registration,5);assert.equal(s.story.selectedHouse,"Aurora");assert.deepEqual(s.story.lessonProgress,expected.lessonProgress??story.lessonProgress??lessons);
  if(check)await check(p,s);
  console.log("JOURNEY_LOCAL_RECOVERY_CASE_PASS",label,JSON.stringify(expected));
 }finally{await context.close();}
}
try{
 await caseRun("stale courtyard beyond walkable area",{room:"court",x:100,z:100},enrolled,{room:"court",x:0,z:10});
 await caseRun("locked academic room",{room:"academic-floor-4",x:12.15,z:-21.8},enrolled,{room:"academic-floor-4",x:0,z:5.9},async(p,s)=>{
   assert.deepEqual(s.story.academicAccess,access);
   await p.locator("#journeyButton").tap();
   const forged={format:"Aurora.1",records:[{version:1,room:"academic-floor-4",x:12.15,z:-21.8},s.story,wallet,null,null]};
   await p.locator("#saveFile").setInputFiles({name:"locked.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(forged))});
   await p.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("incompatível"));
   const malformed=structuredClone(forged);malformed.records[0].x=0;malformed.records[0].z=5.9;malformed.records[4]={version:1,events:{},earnedTitles:[],completedAt:1};
   await p.locator("#saveFile").setInputFiles({name:"bad-school.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(malformed))});
   await p.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("incompatível"));
   await p.locator("#journey form button").tap();
   const after=await snapshot(p);expectPos(after,"academic-floor-4",0,5.9);assert.deepEqual(after.story.academicAccess,access);
   // A malformed local wallet must not prevent restoring a known valid portable
   // file, or overwrite a previous valid recovery copy.
   const valid={format:"Aurora.1",records:[{version:1,room:"academic-floor-4",x:0,z:5.9},after.story,wallet,null,null]};
   await p.locator("#journeyButton").tap();
   await p.evaluate(valid=>{localStorage.setItem("aurora.beforeImport.v1",JSON.stringify(valid));localStorage.setItem("aurora-rpg-economy-v1","{broken");},valid);
   p.on("dialog",d=>d.accept());
   await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#saveFile").setInputFiles({name:"recover-valid.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(valid))})]);
   await p.waitForFunction(()=>window.__auroraDebug?.room==="academic-floor-4"&&window.__auroraAssetStatus?.().metadataLoaded);
   const preserved=await p.evaluate(()=>({raw:JSON.parse(localStorage.getItem("aurora.beforeImport.invalid.v1")).raw[2],previous:JSON.parse(localStorage.getItem("aurora.beforeImport.v1")),wallet:JSON.parse(localStorage.getItem("aurora-rpg-economy-v1"))}));
   assert.equal(preserved.raw,"{broken");assert.deepEqual(preserved.previous,valid);assert.deepEqual(preserved.wallet,wallet);
   console.log("VALID_IMPORT_RECOVERS_CORRUPT_LOCAL_WITH_RAW_AND_PREVIOUS_BACKUP_PASS");

 });
 await caseRun("wrong private wing",{room:"residence-aurora",x:-14.3,z:2.02},enrolled,{room:"residence-aurora",x:0,z:6},async(p,s)=>assert.equal(s.story.housingWing,"masculina"));
 await caseRun("wrong house unauthorized",{room:"residence-brumafria",x:14.3,z:2.02},enrolled,{room:"court",x:0,z:10});
 await caseRun("invalid garden coordinate",{room:"garden",x:100,z:100},enrolled,{room:"garden",x:0,z:5.25},async(p,s)=>assert.equal(s.story.temporusBonded,true));
 await caseRun("first seal legitimate room",{room:"academic-basement",x:sealX,z:sealZ},fullNight,{room:"academic-basement",x:sealX,z:sealZ},async(p,s)=>{assert.equal(s.story.actionBlockIndex,12);assert.deepEqual(s.story.narrativeProgress,fullNight.narrativeProgress);});
 await caseRun("invalid optional botany preserves prior night and seal",{room:"academic-basement",x:sealX,z:sealZ},{...fullNight,narrativeProgress:{...fullNight.narrativeProgress,botany:{version:1,evidence:["verify-syl"]}}},{room:"academic-basement",x:sealX,z:sealZ},async(p,s)=>{assert.equal(s.story.actionBlockIndex,12);assert.deepEqual(s.story.narrativeProgress,fullNight.narrativeProgress);});
 let extraLessons=lessons;
 for(const id of ["y1_herbologia_02","y1_historia_02"]){
   const l=LESSONS.find(l=>l.id===id);
   for(const stage of l.stages)for(const option of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
     const a=applyLessonAction(extraLessons,id,{type:stage.type==="dialogue"?"continue":"select",id:option});assert(a.ok);extraLessons=a.progress;
   }
 }
 const validBotany={version:1,evidence:["observe-herbs","compare-collection","verify-syl"]};
 const brokenHistory={...fullNight,lessonProgress:extraLessons,narrativeProgress:{...fullNight.narrativeProgress,botany:validBotany,historyInvestigation:{version:1,evidence:["verify-note"]}}};
 await caseRun("invalid history preserves valid botanical records and seal",{room:"academic-basement",x:sealX,z:sealZ},brokenHistory,{room:"academic-basement",x:sealX,z:sealZ},async(p,s)=>{assert.equal(s.story.actionBlockIndex,12);assert.deepEqual(s.story.narrativeProgress,{...fullNight.narrativeProgress,botany:validBotany});});
 const unrelatedLessonDamage={...fullNight,lessonProgress:{...lessons,records:{...lessons.records,y1_pocoes_01:{stage:99,step:0,mistakes:0},y1_pocoes_02:{stage:8,step:0,mistakes:0},unknown:{stage:8,step:0,mistakes:0}}}};
 await caseRun("unrelated damaged lesson preserves valid mastery and first seal",{room:"academic-basement",x:sealX,z:sealZ},unrelatedLessonDamage,{room:"academic-basement",x:sealX,z:sealZ,lessonProgress:lessons},async(p,s)=>{assert.equal(s.story.actionBlockIndex,12);assert.deepEqual(s.story.narrativeProgress,fullNight.narrativeProgress);assert(!s.story.lessonProgress.records.y1_pocoes_02);});
 // Invalid grants cannot retain physical receipts that depended on those grants.
 // Earned legacy lesson mastery is preserved; the sealed route is not.
 const safeLessons=structuredClone(lessons);delete safeLessons.herbologyPractice;delete safeLessons.historyStudy;
 const forgedSeal={...fullNight,academicAccess:{...access,permanent:[]}};
 await caseRun("forged first seal with invalid grants",{room:"academic-basement",x:sealX,z:sealZ},forgedSeal,{room:"court",x:0,z:10,lessonProgress:safeLessons},async(p,s)=>{assert.equal(s.story.actionBlockIndex,0);assert.equal(s.story.narrativeProgress.research.seal,false);assert(!s.story.academicAccess.permanent.includes("academic-basement"));});
 assert.deepEqual(errors,[]);console.log("JOURNEY_LOCAL_SAFE_RECOVERY_PORTABLE_REJECTION_NIGHT_SEAL_STORY_PRESERVED_PASS");
}finally{await browser.close();}
