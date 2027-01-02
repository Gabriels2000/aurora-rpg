import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {TRANSFIG_SECTOR,TRANSFIG_ACTORS,TRANSFIG_EXERCISES} from "./src/transfiguration-practice.js";
import {tapLessonAction} from "./lesson-test-actions.mjs";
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
const story={...base,academicAccess:access,lessonProgress:{version:1,records:{}}};
await page.addInitScript(({story,wallet,room})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x:5.8,z:-9.5}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,room:TRANSFIG_SECTOR});
async function ready(){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===room&&d.frameCount>5&&d.getTransfigurationLabStatus();},TRANSFIG_SECTOR,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),lab:d.getTransfigurationLabStatus(),stored:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.lessonProgress?.transfigurationPractice??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
const gauge=async(label,photo=false)=>{const s=await read(),t=s.telemetry;assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105&&t.drawCalls<=150,JSON.stringify(t));samples.push({label,...s});if(photo)await premiumCapture(page,label);return s;};
async function touchWalk(x,z,{tolerance=.17,limit=90000}={}){
 await waitMovementReady(page);let prior=await read();const start=prior,cdp=await ctx.newCDPSession(page),r=await page.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let frames=0,stalled=0,best=Infinity;const began=Date.now();
 await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-began<limit){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({from:[start.x,start.z],to:[q.x,q.z],target:[x,z],frames});return q;}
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
async function interact(id,{wrong=false,label=null,photo=false,morph=false,restore=false}={}){
 await approach(id);const before=await read();
 if(photo){await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(350);
  await page.locator("#renderCanvas").focus();await page.keyboard.press("c");
  await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});
  await page.keyboard.press("-");await page.keyboard.press("-");
  const canvas=await page.locator("#renderCanvas").boundingBox();const cx=canvas.x+canvas.width*.50,cy=canvas.y+canvas.height*.46;await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+85,cy-70,{steps:8});await page.mouse.up();await page.waitForTimeout(600);
  await gauge(label+"-antes",true);
 }
 await page.locator("#touchInteract").tap();await page.locator("#dialogText").waitFor({state:"visible"});
 const msg=await page.locator("#dialogText").innerText();assert(msg.length>5);
 if(wrong){assert.deepEqual((await read()).stored,before.stored);assert.deepEqual((await read()).lab.shapes,before.lab.shapes);}
 if(morph){
  // Observe real active geometry at an intermediate frame when software
  // renderer cadence permits, then require actual endpoint and persistence.
  const mid=await page.waitForFunction(()=>{const s=window.__auroraDebug.getTransfigurationLabStatus();return s?.active&&s.blend>.025&&s.blend<.975;},undefined,{timeout:10000,polling:50}).then(()=>true).catch(()=>false);
  if(mid)await gauge(label+"-durante",photo);
  await page.waitForFunction(()=>!window.__auroraDebug.getTransfigurationLabStatus()?.active,undefined,{timeout:10000});
  const after=await gauge(label+"-depois",photo);assert.notDeepEqual(after.lab.shapes,before.lab.shapes);assert.equal(after.lab.extents.a.material,"madeira");assert.equal(after.lab.extents.b.material,"pedra");
 }
 if(photo){await page.locator("#dialogClose").tap();await page.locator("#renderCanvas").focus();await page.keyboard.press("c");await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:12000});await page.setViewportSize({width:844,height:390});await page.waitForTimeout(250);}
 else await page.locator("#dialogClose").tap();
 return {before,after:await read(),msg};
}
async function openLesson(id){
 await page.locator("#todayToggle").tap();await page.locator("#lessonOpen").tap();
 await page.locator("#lessonDialog [data-lesson-id='"+id+"']").tap();
}
async function theory(ex,final=false){
 await openLesson(ex.lesson);
 const lesson=LESSONS.find(l=>l.id===ex.lesson);
 for(const [n,stage] of lesson.stages.entries()){
  if(final?n!==7:n===7)continue;
  await page.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n);
  const ids=stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order;
  for(const id of ids)await tapLessonAction(page,id);
 }
 if(!final){assert(await page.locator("[data-physical-requirement=transfiguration]").isVisible());await tapLessonAction(page,"transfiguration-lab-return");}
 else {assert((await page.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await page.locator("#lessonDialog .lesson-close").first().tap();}
 await page.locator("#todayClose").tap();
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();const initial=await read(),learned=JSON.stringify(initial.quick.learned);
 for(const [i,ex] of TRANSFIG_EXERCISES.entries()){
  await theory(ex);
  await interact(TRANSFIG_ACTORS.card);
  if(i===0||i===2)await interact(i===0?TRANSFIG_ACTORS.c:TRANSFIG_ACTORS.a,{wrong:true});
  await interact(TRANSFIG_ACTORS[ex.target]);
  if(i===0)await interact(TRANSFIG_ACTORS.diamond,{wrong:true});
  await interact(ex.model);
  if(ex.reverse)await interact(TRANSFIG_ACTORS.reverse);
  const change=await interact(TRANSFIG_ACTORS[ex.target],{label:"transfig-"+(i+1),photo:i===0||i===1,morph:true});
  assert.equal(change.after.lab.shapes[ex.target],ex.destination);
  assert.equal(change.after.lab.extents.a.material,"madeira");assert.equal(change.after.lab.extents.b.material,"pedra");
  if(i===0){
   await page.reload({waitUntil:"domcontentloaded"});await ready();const resumed=await read();assert.equal(resumed.lab.shapes.a,"circle");assert.equal(resumed.stored.steps[0],ex.applyStep);
  }
  if(ex.stableStep)await interact(TRANSFIG_ACTORS.reverse);
  const restored=await interact(TRANSFIG_ACTORS[ex.target],{label:"transfig-"+(i+1)+"-restaurar",photo:false,morph:true,restore:true});assert.equal(restored.after.lab.shapes[ex.target],ex.original);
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
 for(const ex of TRANSFIG_EXERCISES.slice(0,process.env.AURORA_TRANSFIG_FIRST_ONLY==="1"?1:TRANSFIG_EXERCISES.length))assert.equal(saved.records[1].lessonProgress.records[ex.lesson].stage,8);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("TRANSFIGURATION_REAL_TOUCH_WRONG_OBJECT_MODEL_GRADUAL_RESTORE_RELOAD_EXPORT_NO_SPELL_PASS",JSON.stringify({steps:(await read()).stored.steps,moves:moves.length,samples:samples.map(s=>({label:s.label,blend:s.lab.blend,target:s.lab.target,shape:s.lab.shapes,draw:s.telemetry.drawCalls,mem:s.telemetry.estimatedSceneResourceMiB,lights:s.telemetry.activeLights}))}));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
