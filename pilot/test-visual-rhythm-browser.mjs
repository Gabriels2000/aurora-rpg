import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {VISUAL_RHYTHM_IDS,VISUAL_RHYTHM_SECTOR,RHYTHM_ACTORS} from "./src/visual-rhythm-practice.js";
import {visualRhythmStory,visualRhythmAccess,visualRhythmPlan} from "./test-visual-rhythm-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-visual-rhythm";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[],inputDiagnostics=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
const late=process.env.AURORA_RHYTHM_FINAL==="1",single=Number(process.env.AURORA_RHYTHM_LESSON_NUMBER??0);if(single)assert(single>=21&&single<=28);
const continuation=process.env.AURORA_RHYTHM_CONTINUATION==="1",newBlock=process.env.AURORA_RHYTHM_NEW==="1",s2=late||single>0||process.env.AURORA_RHYTHM_S2==="1"||process.env.AURORA_RHYTHM_S2_LOCKED==="1",s2Locked=process.env.AURORA_RHYTHM_S2_LOCKED==="1",startIndex=single?single-1:late?20:s2?14:newBlock?8:continuation?3:0,endIndex=single?single:late?28:s2?20:newBlock?14:continuation?8:3;let seed={version:1,records:{}};
if(startIndex){const {applyLessonAction}=await import("./test-lesson-gesture-actions.mjs");for(const id of VISUAL_RHYTHM_IDS.slice(0,startIndex)){const l=LESSONS.find(l=>l.id===id);for(const stage of l.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(seed,id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);seed=r.progress;}}if([3,5,8,14,20].includes(startIndex))seed.visualRhythm.steps=seed.visualRhythm.steps.slice(0,startIndex);}
let story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:seed};delete story.prepared;
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
import {calendarAction} from "./src/lote8-calendar.js";
const targetDay=s2?115:10;
for(let step=0;step<(s2?1500:120)&&!(story.actionDay===targetDay&&story.actionBlockIndex===6);step++){const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?'rest':'next-period',expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:'residence-aurora',actor:'residence-rest'});assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};}
assert.equal(story.actionDay,targetDay);
assert.equal(story.actionBlockIndex,6);
if(s2&&!s2Locked){const {completeRhythmS1Fixture}=await import("./test-rhythm-s1-fixture.mjs");story.narrativeProgress={version:1,guardian:{accepted:false,reported:false},semesterRhythmExam:completeRhythmS1Fixture(story,wallet)};}
const walkIn=process.env.AURORA_RHYTHM_WALK_IN==="1";
await p.addInitScript(({story,sector,origin})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:origin.x,z:origin.z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:VISUAL_RHYTHM_SECTOR,origin:walkIn?visualRhythmPlan.entry:{x:-12.15,z:-8.6}});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getVisualRhythmStatus(),save:s.lessonProgress,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
// The product explicitly drops interactions while a camera transition owns
// input. Its debug paused getter reports only pauseMovement, not that flag.
// Wait for real transition + a fresh render frame before sending user input.
async function rhythmInputReady(){
 await waitMovementReady(p);
 await p.waitForFunction(()=>{const d=window.__auroraDebug;return !!d&&!d.getCameraModeStatus()?.transition&&!document.getElementById("technicalHud")?.open;},undefined,{timeout:20000,polling:50});
 const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);
 await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,frame,{timeout:15000,polling:50});
 await waitMovementReady(p);
}
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getVisualRhythmStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await rhythmInputReady();}
// A pointer can remain deflected between the last sample and touchEnd.
// Check the actual stopping position before accepting a waypoint. All
// corrections share the original 45 s deadline and never repeat a tap.
async function walk(x,z){
 await rhythmInputReady();
 const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox();
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 const start=Date.now();
 let held=false,best=Infinity,stalled=0;
 try{
  while(Date.now()-start<45000){
   const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);
   if(dist<.12){
    if(!held)return;
    await send("touchEnd",[]);held=false;
    await rhythmInputReady();
    continue;
   }
   if(dist<best-.012){best=dist;stalled=0;}
   else if(++stalled>45)throw Error("route stuck "+JSON.stringify({x,z,q}));
   if(!held){await send("touchStart",[{x:cx,y:cy,id:1}]);held=true;}
   const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist;
   const amp=Math.min(.90,.23+dist*(dist<1.2?.27:.66));
   await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);
   await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
  }
  throw Error("route timeout "+JSON.stringify({x,z,best,stalled,player:await read()}));
 }finally{if(held)await send("touchEnd",[]);await cdp.detach();}
}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(VISUAL_RHYTHM_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,visualRhythmPlan))return false;}return true;};
function route(a,b){if(clear(a,b))return [b];const cell=.35,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<12000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.0&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.x>-20.1&&v.x<-4.2&&v.z>-14.9&&v.z<-2.4&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No physical route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;}
async function approach(key){await rhythmInputReady();const q=await read(),a=q.lab.actors.find(a=>a.id===RHYTHM_ACTORS[key]);assert(a,key);for(const v of route(q,a))await walk(v.x,v.z);await rhythmInputReady();
 const stopped=await read();
 inputDiagnostics.push({event:"approach",key,x:stopped.x,z:stopped.z,distance:Math.hypot(stopped.x-a.x,stopped.z-a.z),actor:stopped.actor,frame:stopped.frame});
 try{await p.waitForFunction(({id,label})=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()===id&&!d.dialogOpen&&!d.paused&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none"&&b.getAttribute("aria-label")==="Interagir: "+label;},{id:a.id,label:a.label},{timeout:15000,polling:50});}
 catch(error){
  const gate=await p.evaluate(()=>{const d=window.__auroraDebug,b=document.querySelector("#touchInteract");return {actor:d.getNearbyActor(),prompt:b?.getAttribute("aria-label"),frame:d.frameCount,x:d.player.position.x,z:d.player.position.z,paused:d.paused,dialog:d.dialogOpen,transition:d.getCameraModeStatus()?.transition};});
  inputDiagnostics.push({event:"missing-prompt",gate,expected:a});
  console.error("RHYTHM_APPROACH_FAILED",JSON.stringify(inputDiagnostics.slice(-2)));
  throw error;
 }
}
const sample=async(label)=>{const q=await read();samples.push({label,practice:q.lab.practice,telemetry:q.telemetry});assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;};
async function act(key){
 await approach(key);const before=await read(),id=RHYTHM_ACTORS[key];
 assert.equal(before.actor,id);const button=p.locator("#touchInteract");assert(await button.isVisible());
 await button.tap();
 // Never replay an action: an already committed receipt or transient
 // interaction failure must remain visible in the failed-test report.
 try{await p.locator("#dialogText").waitFor({state:"visible"});}
 catch(error){const after=await read(),gate=await p.evaluate(()=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return {paused:d.paused,dialogOpen:d.dialogOpen,camera:d.getCameraModeStatus(),prompt:b?.getAttribute("aria-label"),display:b?getComputedStyle(b).display:null,todayHidden:document.getElementById("todayPanel")?.hidden,transition:!!document.querySelector("#sceneTransition.is-active"),technical:document.getElementById("technicalHud")?.open,visibility:document.visibilityState};});inputDiagnostics.push({key,before:{actor:before.actor,frame:before.frame,practice:before.lab.practice,save:before.save.visualRhythm},after:{actor:after.actor,frame:after.frame,practice:after.lab.practice,save:after.save.visualRhythm},gate,error:String(error)});throw error;}
 const r=await sample(key);await p.locator("#dialogClose").tap();await rhythmInputReady();return r;
}
async function photo(label){const capture=!process.env.AURORA_RHYTHM_CAPTURE_ONE||label.startsWith("rhythm-"+(startIndex+1)+"-");await approach("pause");await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);await rhythmInputReady();if(capture)await premiumCapture(p,label+"-classic");await rhythmInputReady();await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.keyboard.press("-");await p.keyboard.press("-");const c=await p.locator("#renderCanvas").boundingBox();await p.mouse.move(c.x+c.width*.50,c.y+c.height*.43);await p.mouse.down();await p.mouse.move(c.x+c.width*.50+100,c.y+c.height*.43-85,{steps:8});await p.mouse.up();await p.waitForTimeout(350);await rhythmInputReady();if(capture)await premiumCapture(p,label);await rhythmInputReady();await p.keyboard.press("c");await p.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c?.mode==="classic"&&!c.transition;},undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(200);await rhythmInputReady();}
async function theory(id,final=false){
  const teacher=await p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active.find(a=>a.name==="Lucien Bellamy"));
  assert.equal(teacher?.roomId,"atelie_de_runas_e_artes");
  for(const v of route(await read(),{x:-12.25,z:-10.8}))await walk(v.x,v.z);
  await rhythmInputReady();await p.waitForFunction(id=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()==="school-citizen-"+id&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none";},teacher.id,{timeout:15000});
  await p.locator("#touchInteract").tap();
  const seat=p.locator("#scheduledLessonStart");
  assert.equal(await seat.getAttribute("data-lesson-id"),id);
  await seat.tap();
  await p.locator("[data-lesson-attendance=present]").waitFor({timeout:15000});
  const presence=await p.evaluate(()=>({pose:window.__auroraDebug.residencePose?.active?.kind??null,teacher:document.querySelector(".lesson-teacher")?.textContent}));
  inputDiagnostics.push({event:"attendance",id,final,...presence});
  const l=LESSONS.find(x=>x.id===id);for(const [n,s] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order)await tapLessonAction(p,a);}
 if(!final){assert(await p.locator("[data-physical-requirement=visual-rhythm]").isVisible());await tapLessonAction(p,"visual-rhythm-return");}else{assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await p.locator("#lessonDialog .lesson-close").first().tap();}await waitMovementReady(p);}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();
 if(walkIn){
  const entry=visualRhythmPlan.entry;
  assert(Math.hypot(start.x-entry.x,start.z-entry.z)<.25,"Entrada do pavimento");
  for(const [x,z] of [[0,2],[0,-2],[0,-6],[0,-8.6],[-2.5,-8.6],[-4.7,-8.6],[-8.5,-8.6],[-12.15,-8.6]]){
   const q=await read();
   assert(clear(q,{x,z}),"Passagem até o Ateliê");
   await walk(x,z);
   const arrived=await read();
   console.log("RHYTHM_WALK_IN",arrived.frame,arrived.x,arrived.z);
  }
 }
 if(s2Locked){const teacher=await p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active.find(a=>a.name==="Lucien Bellamy"));for(const v of route(await read(),{x:-12.25,z:-10.8}))await walk(v.x,v.z);await rhythmInputReady();await p.waitForFunction(id=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()==="school-citizen-"+id&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none";},teacher.id);await p.locator("#touchInteract").tap();assert.equal(await p.locator("#scheduledLessonStart").count(),0);assert((await p.locator("#rhythmSemesterNotice").innerText()).includes("avaliação presencial"));assert.deepEqual((await read()).save,start.save);console.log("RHYTHM_S2_ACTUAL_TEACHER_REJECTS_MISSING_S1_PASS");}
 else{
 for(const [i,id] of VISUAL_RHYTHM_IDS.entries()){
  if(i<startIndex||i>=endIndex)continue;
  await theory(id);
  assert(!await p.evaluate(()=>window.__auroraDebug.residencePose?.active));
  console.log("RHYTHM_AT_WORKBENCH",id);
  for(let n=0;n<20;n++){
   const q=await read(),v=q.lab.practice;if(v.done)break;
   if(v.phase==="select"&&v.filled===0){const wrong=v.next==="circle"?"diamond":"circle",r=await act(wrong);assert.equal(r.lab.practice.step,v.step);assert.equal(r.lab.practice.mistakes,v.mistakes+1);if(v.patternIndex===0)await photo("rhythm-"+(i+1)+"-before");}
   if(v.phase==="verify"&&v.patternIndex===0)await photo("rhythm-"+(i+1)+"-after");
   const r=await act(v.next);assert.equal(r.save.visualRhythm.steps[i],v.step+1);
   if(v.phase==="select"){assert.deepEqual(r.lab.practice.record,v.pattern.slice(0,v.filled+1));if(i===startIndex&&v.patternIndex===0&&v.filled===1){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await read()).lab.practice.record,v.pattern.slice(0,v.filled+1));}}
  }
  assert((await read()).lab.practice.done);await theory(id,true);assert.equal((await read()).save.records[id].stage,8);
  console.log("VISUAL_RHYTHM_REAL_PATTERN_MASTERY",id);
 }
 await p.reload({waitUntil:"domcontentloaded"});await ready();
 const end=await read();const totals=[12,10,11,12,14,8,10,12,12,12,12,12,12,13,14,12,12,14,16,15,14,15,14,16,14,15,14,15];assert.deepEqual(end.save.visualRhythm.steps,totals.map((n,i)=>i<endIndex?n:0));assert.equal(end.save.visualRhythm.mistakes,(endIndex-startIndex)*2);assert.deepEqual(end.quick.learned,start.quick.learned);
 await p.locator("#compass").tap();
 await p.locator('[data-grim-tab="lessons"]').tap();
 for(const id of VISUAL_RHYTHM_IDS.slice(startIndex,endIndex)){
  assert.equal(end.save.records[id].stage,8);
  assert.match(await p.locator('[data-grim-lesson="'+id+'"]').textContent(),/Domínio registrado no grimório/);
 }
 await p.locator("#bookClose").tap();
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].lessonProgress,end.save);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("VISUAL_RHYTHM_REAL_TOUCH_PATTERNS_VISIBLE_REGISTRY_NO_TIMER_WRONG_RETRY_RELOAD_EXPORT_PASS",{startIndex,endIndex,lessons:endIndex-startIndex,samples:samples.length});
 }
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external,inputDiagnostics},null,2));await browser.close();}
