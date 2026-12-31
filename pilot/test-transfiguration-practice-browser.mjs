import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {completeTransfigurationS1Fixture} from "./test-transfiguration-s1-fixture.mjs";
import {openPresentLesson,teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {captureRefinedPhase} from "./capture-refined-phase.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {TRANSFIG_SECTOR,TRANSFIG_ACTORS,TRANSFIG_EXERCISES,TRANSFIG_PRECISION_PATTERN} from "./src/transfiguration-practice.js";
import {drawGesture,tapLessonAction} from "./lesson-test-actions.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-transfig-shots";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],samples=[],moves=[];
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await ctx.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on("dialog",d=>d.accept());
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};
const access=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
const sixthOnly=process.env.AURORA_TRANSFIG_SIXTH_ONLY==="1",seventhOnly=process.env.AURORA_TRANSFIG_SEVENTH_ONLY==="1",eighthOnly=process.env.AURORA_TRANSFIG_EIGHTH_ONLY==="1",ninthOnly=process.env.AURORA_TRANSFIG_NINTH_ONLY==="1",explicit=process.env.AURORA_TRANSFIG_LESSON_NUMBER?Number(process.env.AURORA_TRANSFIG_LESSON_NUMBER)-1:null,focusIndex=explicit??(ninthOnly?8:eighthOnly?7:seventhOnly?6:sixthOnly?5:null);
const finalBlock=process.env.AURORA_TRANSFIG_FINAL==="1";
const s2Locked=process.env.AURORA_TRANSFIG_S2_LOCKED==="1",s2=finalBlock||s2Locked||process.env.AURORA_TRANSFIG_S2==="1"||(focusIndex!==null&&focusIndex>=14),startIndex=focusIndex??(finalBlock?20:s2?14:0),endIndex=focusIndex!==null?focusIndex+1:finalBlock?28:s2?20:14;
let prior={version:1,records:{}};
if(startIndex){for(const ex of TRANSFIG_EXERCISES.slice(0,startIndex)){const lesson=LESSONS.find(l=>l.id===ex.lesson);for(const stage of lesson.stages){const actions=stage.type==="dialogue"?[{type:"continue"}]:(stage.type==="choice"?[stage.correct]:stage.order).map(id=>({type:"select",id}));for(const action of actions){const r=fixtureAction(prior,ex.lesson,action);assert(r.ok,r.message);prior=r.progress;}}}console.log("STRUCTURAL_CHECKPOINT_PRIOR_"+startIndex+"_NOT_BROWSER_COMPLETION");}
let story={...base,academicAccess:access,lessonProgress:prior},startingPosition={version:1,room:TRANSFIG_SECTOR,x:5.8,z:-9.5},lockedSite=null;
if(s2){for(let n=0;story.actionDay<114;n++){assert(n<1500);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
 if(!s2Locked)story.narrativeProgress={version:1,guardian:{accepted:false,reported:false},semesterTransfigurationExam:completeTransfigurationS1Fixture(story,wallet)};
 else{const cp=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===TRANSFIG_EXERCISES[14].lesson));story=cp.story;startingPosition=cp.position;lockedSite=cp.site;}
}
await page.addInitScript(({story,wallet,startingPosition})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(startingPosition));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,startingPosition});
async function ready(){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===room&&d.frameCount>5&&d.getTransfigurationLabStatus();},TRANSFIG_SECTOR,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),lab:d.getTransfigurationLabStatus(),stored:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.lessonProgress?.transfigurationPractice??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
const gauge=async(label,photo=false)=>{const s=await read(),t=s.telemetry;assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105&&t.drawCalls<=150,JSON.stringify(t));samples.push({label,...s});if(photo)await premiumCapture(page,label);return s;};
async function touchWalk(x,z,{tolerance=.17,limit=90000}={}){
 await waitMovementReady(page);let prior=await read();const start=prior,cdp=await ctx.newCDPSession(page),r=await page.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let frames=0,stalled=0,best=Infinity;const began=Date.now();
 await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-began<limit){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){await send("touchMove",[{x:cx,y:cy,id:1}]);moves.push({from:[start.x,start.z],to:[q.x,q.z],target:[x,z],frames});return q;}
 if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>45)throw Error("touch route stalled "+JSON.stringify({target:[x,z],q,dist}));
 const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.24,dist*.7+.24));
 await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
 const after=await read();assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1);prior=after;frames++;
 }throw Error("touch timeout "+JSON.stringify({x,z,position:await read()}));}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function approach(id){
 const q=await read(),a=q.lab.actors.find(a=>a.id===id);assert(a,id);
 if(Math.hypot(q.x-a.x,q.z-a.z)<=.25){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});return;}
 // Existing clear central aisle links these actual bench anchors.
 await touchWalk(q.x,-9.5);await touchWalk(a.x,-9.5);await touchWalk(a.x,a.z);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});
}
async function interact(id,{wrong=false,label=null,photo=false,morph=false,restore=false,operation=null}={}){
 await approach(id);const before=await read();
 if(photo){await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(350);
  await page.locator("#renderCanvas").focus();await page.keyboard.press("c");
  await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});
  await page.keyboard.press("-");await page.keyboard.press("-");
  const canvas=await page.locator("#renderCanvas").boundingBox();const cx=canvas.x+canvas.width*.50,cy=canvas.y+canvas.height*.46;await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+(process.env.AURORA_REFINED_PHASES==="1"?240:85),cy-(process.env.AURORA_REFINED_PHASES==="1"?105:70),{steps:8});await page.mouse.up();await page.waitForTimeout(600);
  await gauge(label+"-antes",true);
 }
 const phaseCapture=photo&&morph&&!operation?.gesture&&process.env.AURORA_REFINED_PHASES==="1"?captureRefinedPhase(page,label+"-reshape-real",{kind:"transfigure",phase:"reshape",out}):null;
 // Release the joystick and allow the real action prompt to stabilize.
 await waitMovementReady(page);
 const stable=await read();assert.equal(stable.actor,id);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id&&!window.__auroraDebug.dialogOpen&&getComputedStyle(document.getElementById("touchInteract")).display!=="none",id,{timeout:15000});
 const button=page.locator("#touchInteract");
 await button.tap();
 const opened=await page.waitForFunction(()=>window.__auroraDebug.dialogOpen||!!document.querySelector("#defensePracticeDialog[open]"),null,{timeout:3500}).then(()=>true).catch(()=>false);
 if(!opened){
   const missed=await read();
   console.log("MOBILE_ACTION_TAP_NO_DIALOG_DIAGNOSTIC",JSON.stringify({id,actor:missed.actor,steps:missed.stored,frame:missed.frame,button:await button.getAttribute("aria-label")}));
   assert.deepEqual(missed.stored,before.stored,"Never replay an already committed action");
   assert.equal(missed.actor,id);
   await waitMovementReady(page);await button.tap();
 }
 if(operation?.gesture){
  const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});
  const board=modal.locator(".gesture-board"),submit=modal.locator(".gesture-controls button[data-lesson-action]");
  const gesturePattern=typeof operation.gesture==="string"?GESTURE_PATTERNS[operation.gesture]:TRANSFIG_PRECISION_PATTERN;
  await drawGesture(page,board,traceSample(gesturePattern).reverse());assert(await submit.isEnabled());await submit.tap();
  await page.waitForFunction(()=>document.querySelector("#defensePracticeDialog[open] .defense-feedback")?.textContent.includes("Precisão:"),null,{timeout:15000});
  assert.deepEqual((await read()).stored,before.stored);assert.deepEqual((await read()).lab.shapes,before.lab.shapes);
  if(photo)await gauge(label+"-gesto-rejeitado",true);
  await drawGesture(page,modal.locator(".gesture-board"),traceSample(gesturePattern));await modal.locator(".gesture-controls button[data-lesson-action]").tap();await modal.waitFor({state:"hidden",timeout:15000});
 }
 await page.locator("#dialogText").waitFor({state:"visible"});
 const msg=await page.locator("#dialogText").innerText();assert(msg.length>5);
 if(wrong){assert.deepEqual((await read()).stored,before.stored);assert.deepEqual((await read()).lab.shapes,before.lab.shapes);}
 if(morph){
  if(phaseCapture)await phaseCapture;
  // Observe real active geometry at an intermediate frame when software
  // renderer cadence permits, then require actual endpoint and persistence.
  const mid=!(photo&&process.env.AURORA_REFINED_PHASES==="1")&&await page.waitForFunction(()=>{const s=window.__auroraDebug.getTransfigurationLabStatus();return s?.active&&s.blend>.025&&s.blend<.975;},undefined,{timeout:10000,polling:50}).then(()=>true).catch(()=>false);
  if(mid)await gauge(label+"-durante",photo);
  await page.waitForFunction(()=>!window.__auroraDebug.getTransfigurationLabStatus()?.active,undefined,{timeout:10000});
  const after=await gauge(label+"-depois",photo);if(operation){if(operation.target==="paper")assert.notEqual(after.lab.paperState,before.lab.paperState);else if(operation.target==="token")assert.notEqual(after.lab.tokenState,before.lab.tokenState);else assert.notDeepEqual(after.lab.shapes,before.lab.shapes);}else if(label?.startsWith("transfig-8")||label?.startsWith("transfig-9")){assert.deepEqual(after.lab.shapes,before.lab.shapes);assert.notEqual(after.lab.tokenState,before.lab.tokenState);}else if(label?.startsWith("transfig-7")){assert.deepEqual(after.lab.shapes,before.lab.shapes);assert.notEqual(after.lab.paperState,before.lab.paperState);}else if(label?.startsWith("transfig-6")){assert.deepEqual(after.lab.shapes,before.lab.shapes);assert.notDeepEqual(after.lab.pigments,before.lab.pigments);}else assert.notDeepEqual(after.lab.shapes,before.lab.shapes);assert.equal(after.lab.extents.a.material,"madeira");assert.equal(after.lab.extents.b.material,"pedra");
 }
 if(photo){await page.locator("#dialogClose").tap();await page.locator("#renderCanvas").focus();await page.keyboard.press("c");await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:12000});await page.setViewportSize({width:844,height:390});await page.waitForTimeout(250);}
 else await page.locator("#dialogClose").tap();
 return {before,after:await read(),msg};
}
async function openLesson(id){
 await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=lessons]").tap();await page.locator("#lessonOpen").tap();
 await openLessonCard(page,"#lessonDialog [data-lesson-id='"+id+"']","tap");
}
async function theory(ex,final=false){
 await openPresentLesson(page,ex.lesson);
 const lesson=LESSONS.find(l=>l.id===ex.lesson);
 for(const [n,stage] of lesson.stages.entries()){
  if(final?n!==7:n===7)continue;
  await page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
  const ids=stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order;
  for(const id of ids)await tapLessonAction(page,id);
 }
 if(!final){assert(await page.locator("[data-physical-requirement=transfiguration]").isVisible());await tapLessonAction(page,"transfiguration-lab-return");}
 else {assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await page.locator("#lessonDialog .lesson-close").first().tap();}
 if(await page.locator("#todayClose").isVisible())await page.locator("#todayClose").tap();
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();const initial=await read(),learned=JSON.stringify(initial.quick.learned);
 if(s2Locked){await walkToTeacher(page,lockedSite);await page.locator("#touchInteract").tap();assert.equal(await page.locator("#scheduledLessonStart").count(),0);assert((await page.locator("#transfigurationSemesterNotice").innerText()).includes("avaliação presencial"));assert.deepEqual((await read()).stored,initial.stored);console.log("TRANSFIGURATION_S2_REAL_TEACHER_REJECTS_MISSING_S1_PASS");}
 else{
 for(const [i,ex] of TRANSFIG_EXERCISES.entries()){
  if(i<startIndex||i>=endIndex)continue;
  if(i>=5){await openLesson(ex.lesson);assert(await page.locator("[data-lesson-attendance=notebook]").isVisible());assert.equal(await page.locator("[data-lesson-action=continue]").count(),0);await page.locator("#lessonDialog header button").tap();await page.locator("#todayClose").tap();}
  await theory(ex);
  if(ex.operations){
    const assertOperation=(lab,op)=>{if(op.target==="paper")assert.equal(lab.paperState,op.to);else if(op.target==="token")assert.equal(lab.tokenState,op.to);else assert.equal(lab.shapes[op.target],op.to);};
    for(const [index,actorId] of ex.actions.entries()){
      const operation=ex.operations[index+1],morph=operation&&["apply","restore"].includes(operation.action);
      if(index===1)await interact(actorId===TRANSFIG_ACTORS.c?TRANSFIG_ACTORS.a:TRANSFIG_ACTORS.c,{wrong:true});
      const result=await interact(actorId,{label:"transfig-"+(i+1)+"-step-"+(index+1),morph:!!morph,photo:!!morph,operation});
      assert.equal((await read()).stored.steps[i],index+1);
      if(operation){
        assertOperation(result.after.lab,operation);
        if(i===22&&index===5){const g=result.after.lab.tokenGeometry;assert.equal(result.after.lab.tokenState,"large-hex");assert(Math.abs(g.width/.24-1.5)<.001&&Math.abs(g.height/.16-1.5)<.001);assert(g.width>g.depth+.02);}
        if(i===23&&index===0){const g=result.after.lab.tokenGeometry;assert(g.width>g.depth*1.7);assert.equal(result.after.lab.tokenState,"elongated-circle");}
        if(i===23&&index===4){const g=result.after.lab.tokenGeometry;assert(Math.abs(g.width-g.depth)<.001);assert.equal(result.after.lab.tokenState,"large-circle");}
        if(i===27&&index===12){assert.deepEqual(result.after.lab.shapes,{a:"circle",b:"triangle"});assert.equal(result.after.lab.tokenState,"large-circle");assert.equal(result.after.lab.paperState,"folded");}

        if(i===13&&index===6)assert.deepEqual(result.after.lab.shapes,{a:"circle",b:"diamond"});
        if(i===13&&index===8)assert.deepEqual(result.after.lab.shapes,{a:"circle",b:"square"});
        if(operation.action==="prepare"||operation.action==="apply"){
          await page.reload({waitUntil:"domcontentloaded"});await ready();const restored=await read();
          assertOperation(restored.lab,operation);assert.equal(restored.stored.steps[i],index+1);
        }
      }
    }
    await theory(ex,true);
    console.log("TRANSFIGURATION_REAL_TOUCH_EXERCISE_PASS",i+1,ex.title,JSON.stringify((await read()).stored));
    continue;
  }
  await interact(TRANSFIG_ACTORS.card);
  if(i===0||i===2)await interact(i===0?TRANSFIG_ACTORS.c:TRANSFIG_ACTORS.a,{wrong:true});
  await interact(TRANSFIG_ACTORS[ex.target]);
  if(i===0)await interact(TRANSFIG_ACTORS.diamond,{wrong:true});
  await interact(ex.model);
  if(ex.reverse)await interact(TRANSFIG_ACTORS.reverse);
  const change=await interact(TRANSFIG_ACTORS[ex.target],{label:"transfig-"+(i+1),photo:i===0||i===1||i>=5,morph:true});
  if(i>=7){assert.equal(change.after.lab.tokenState,ex.destination);if(i===8){assert(Math.abs(change.after.lab.tokenGeometry.width/.24-1.5)<.001);assert(Math.abs(change.after.lab.tokenGeometry.height/.16-1.5)<.001);}await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.tokenState,ex.destination);assert.equal((await read()).stored.steps[i],ex.applyStep);}else if(i===6){assert.equal(change.after.lab.paperState,"folded");assert(change.after.lab.paperGeometry.rise>.20);await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.paperState,"folded");assert.equal((await read()).stored.steps[6],ex.applyStep);}else assert.equal(change.after.lab.shapes[ex.target],ex.destination);
  if(i===5){assert.equal(change.after.lab.pigments.a,"verde");await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.pigments.a,"verde");assert.equal((await read()).stored.steps[5],ex.applyStep);}
  assert.equal(change.after.lab.extents.a.material,"madeira");assert.equal(change.after.lab.extents.b.material,"pedra");
  if(i===0){
   await page.reload({waitUntil:"domcontentloaded"});await ready();const resumed=await read();assert.equal(resumed.lab.shapes.a,"circle");assert.equal(resumed.stored.steps[0],ex.applyStep);
  }
  if(ex.stableStep)await interact(TRANSFIG_ACTORS.reverse);
  const restored=await interact(TRANSFIG_ACTORS[ex.target],{label:"transfig-"+(i+1)+"-restaurar",photo:false,morph:true,restore:true});if(i>=7){assert.equal(restored.after.lab.tokenState,ex.original);assert(Math.abs(restored.after.lab.tokenGeometry.width-.24)<.001);}else if(i===6){assert.equal(restored.after.lab.paperState,"flat");assert.equal(restored.after.lab.paperGeometry.rise,0);}else assert.equal(restored.after.lab.shapes[ex.target],ex.original);if(i===5)assert.equal(restored.after.lab.pigments.a,"natural");
  await interact(TRANSFIG_ACTORS.card);assert.equal((await read()).stored.steps[i],ex.actions.length);
  await theory(ex,true);
  console.log("TRANSFIGURATION_REAL_TOUCH_EXERCISE_PASS",i+1,ex.title,JSON.stringify((await read()).stored));
  if(process.env.AURORA_TRANSFIG_FIRST_ONLY==="1")break;
 }
 assert.equal(JSON.stringify((await read()).quick.learned),learned);
 // Real portable export retains the separate practice, not a new spell.
 await page.locator("#journeyButton").tap();
 const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
 const saved=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(saved.records[1].lessonProgress.transfigurationPractice,(await read()).stored);
 for(const ex of TRANSFIG_EXERCISES.slice(0,process.env.AURORA_TRANSFIG_FIRST_ONLY==="1"?1:endIndex))assert.equal(saved.records[1].lessonProgress.records[ex.lesson].stage,8);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("TRANSFIGURATION_REAL_TOUCH_WRONG_OBJECT_MODEL_GRADUAL_RESTORE_RELOAD_EXPORT_NO_SPELL_PASS",JSON.stringify({steps:(await read()).stored.steps,moves:moves.length,samples:samples.map(s=>({label:s.label,blend:s.lab.blend,target:s.lab.target,shape:s.lab.shapes,draw:s.telemetry.drawCalls,mem:s.telemetry.estimatedSceneResourceMiB,lights:s.telemetry.activeLights}))}));
 }
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
