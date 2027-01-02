import {tapLessonAction} from "./lesson-test-actions.mjs";
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {POTION_ACTORS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_LAVENDER_ID,POTION_IDENTIFY_ID,POTION_MEASURES_ID,POTION_LESSON_ID} from "./src/potion-lab.js";
import {LESSONS,applyLessonAction,lessonRecord} from "./src/lesson-engine.js";
import {verifiedPotionCheckpoint,completePotionLabFixture} from "./test-potion-lab-fixture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199";
const out=process.env.AURORA_CAPTURE_DIR||"/workspace/shared/aurora-potion-demos/browser";
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
let prior=verifiedPotionCheckpoint();
const first=LESSONS.find(l=>l.id===POTION_LESSON_ID);
for(const s of first.stages.slice(lessonRecord(prior,first.id).stage))for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(prior,first.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.changed&&r.ok);prior=r.progress;}
assert(lessonRecord(prior,first.id).completed);
const second=LESSONS.find(l=>l.id===POTION_MEASURES_ID);
for(const st of second.stages.slice(0,7))for(const id of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,second.id,{type:st.type==="dialogue"?"continue":"select",id});assert(r.changed&&r.ok);prior=r.progress;}
prior=completePotionLabFixture(prior,POTION_MEASURES_ID);
for(const id of second.stages[7].order){const r=applyLessonAction(prior,second.id,{type:"select",id});assert(r.changed&&r.ok);prior=r.progress;}
assert(lessonRecord(prior,second.id).completed);
const third=LESSONS.find(l=>l.id===POTION_IDENTIFY_ID);
for(const st of third.stages.slice(0,7))for(const id of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,third.id,{type:st.type==="dialogue"?"continue":"select",id});assert(r.changed&&r.ok);prior=r.progress;}
prior=completePotionLabFixture(prior,POTION_IDENTIFY_ID);
const mastery=applyLessonAction(prior,third.id,{type:"select",id:third.stages[7].correct});assert(mastery.changed&&mastery.ok);prior=mastery.progress;
assert(lessonRecord(prior,third.id).completed);
const fourth=LESSONS.find(l=>l.id===POTION_LAVENDER_ID);
for(const st of fourth.stages.slice(0,7))for(const id of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,fourth.id,{type:st.type==="dialogue"?"continue":"select",id});assert(r.changed&&r.ok);prior=r.progress;}
prior=completePotionLabFixture(prior,POTION_LAVENDER_ID);
const mastery4=applyLessonAction(prior,fourth.id,{type:"select",id:fourth.stages[7].correct});assert(mastery4.changed&&mastery4.ok);prior=mastery4.progress;
assert(lessonRecord(prior,fourth.id).completed);
for(const id of [POTION_SOLAR_ID,POTION_ORDER_ID]){
 const lesson=LESSONS.find(l=>l.id===id);
 for(const st of lesson.stages.slice(0,7))for(const k of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,id,{type:st.type==="dialogue"?"continue":"select",id:k});assert(r.changed&&r.ok);prior=r.progress;}
 prior=completePotionLabFixture(prior,id);
 const final=applyLessonAction(prior,id,{type:"select",id:lesson.stages[7].correct});assert(final.changed&&final.ok);prior=final.progress;assert(lessonRecord(prior,id).completed);
}
for(const id of [POTION_MIX_ID,POTION_TIME_ID]){
 const lesson=LESSONS.find(l=>l.id===id);
 for(const st of lesson.stages.slice(0,7))for(const k of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,id,{type:st.type==="dialogue"?"continue":"select",id:k});assert(r.changed&&r.ok);prior=r.progress;}
 prior=completePotionLabFixture(prior,id);
 const final=applyLessonAction(prior,id,{type:"select",id:lesson.stages[7].correct});assert(final.changed&&final.ok);prior=final.progress;assert(lessonRecord(prior,id).completed);
}
assert(!prior.records[POTION_INFUSION_ID]);
const story={...base,academicAccess:grant.progress,lessonProgress:prior},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true});
const p=await context.newPage(),errors=[],external=[],moves=[],evidence=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-5",x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
async function ready(){await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-5"&&d.getPotionLabStatus()?.actors.length===6&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active")},undefined,{timeout:90000});await waitMovementReady(p)}
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor()};});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const lab=()=>p.evaluate(()=>window.__auroraDebug.getPotionLabStatus());
async function touchWalk(x,z,tolerance=.32){await waitMovementReady(p);let prior=await read(),best=Infinity,stalled=0,frames=0,start=prior;const cdp=await context.newCDPSession(p),r=await p.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});await send("touchStart",[{x:cx,y:cy,id:1}]);const began=Date.now();
 try{while(Date.now()-began<110000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tolerance){moves.push({start,to:q,target:[x,z],frames});console.log("WALK",JSON.stringify({x,z,frames,actor:q.actor}));return q;}if(d<best-.02){best=d;stalled=0;}else if(++stalled>80)throw Error("route stalled "+JSON.stringify({q,x,z,d}));const f=(dx*q.fx+dz*q.fz)/d,side=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.96,Math.max(.34,d*.90+.20));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.15,"no teleport");prior=next;frames++;}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const target=id=>lab().then(s=>s.actors.find(a=>a.id===id));
async function reach(id){const a=await target(id);await touchWalk(a.x,a.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});}
const interact=()=>p.locator("#touchInteract").tap();
const close=()=>p.locator("#dialogClose").tap();
async function nearCam(){if((await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode))!=="near"){await p.locator('#renderCanvas').focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const x=window.__auroraDebug.getCameraModeStatus();return x.mode==="near"&&!x.transition},undefined,{timeout:25000})}}
async function classic(){if((await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode))!=="classic"){await p.locator('#renderCanvas').focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic",undefined,{timeout:25000})}}
async function shot(name){const state=await lab();await premiumCapture(p,name);evidence.push({name,state,position:await read()});console.log("CAPTURE",name,JSON.stringify({step:state.step,carrying:state.carrying,pouring:state.pouring,color:state.liquidColor}));}
async function nativeSetup(){await p.setViewportSize({width:1920,height:1080});await nearCam();
  // Rotate the normal third-person camera through actual canvas drag so the
  // shoulder, held instrument and tabletop remain visible simultaneously.
  await p.mouse.move(1250,350);await p.mouse.down();await p.mouse.move(1400,270,{steps:10});await p.mouse.up();await p.waitForTimeout(250);
 }
async function mobileSetup(){await classic();await p.setViewportSize({width:844,height:390});}
let field="infusionStep";const practiceStep=()=>saved().then(s=>s.lessonProgress.potionPractice[field]??0);
async function verifyStep(n){await p.waitForFunction(({field,n})=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.potionPractice[field]===n,{field,n},{timeout:15000});}
async function step(id,n,walk=true){
 if(walk)await reach(id);
 await waitMovementReady(p);
 for(let i=0;i<2;i++){
  await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});
  await interact();try{await p.locator("#dialogClose").waitFor({state:"visible",timeout:3000});break;}catch(e){console.log("TOUCH_RETRY",id,n,JSON.stringify(await read()),await practiceStep());if(i===1)throw e;await waitMovementReady(p);}
 }
 const msg=await p.locator("#dialogClose").evaluate(el=>el.parentElement.innerText);console.log("POTION_"+field,n,id,msg);
 await verifyStep(n);await close();
}
async function wrong(id,n){
 await reach(id);await waitMovementReady(p);
 for(let i=0;i<2;i++){await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});await interact();try{await p.locator("#dialogClose").waitFor({state:"visible",timeout:3000});break;}catch(e){console.log("TOUCH_RETRY_WRONG",id,n,JSON.stringify(await read()),await practiceStep());if(i===1)throw e;await waitMovementReady(p);}}
 assert.equal(await practiceStep(),n);console.log("REJEITADA",await p.locator("#dialogClose").evaluate(el=>el.parentElement.innerText));await close();
}
async function lessonOpen(){
 await waitMovementReady(p);
 for(let i=0;i<2;i++){
  await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-laboratorio_de_pocoes",undefined,{timeout:15000});
  await interact();try{await p.locator("#lessonDialog[open]").waitFor({state:"visible",timeout:3500});return;}catch(e){console.log("PROFESSOR_TOUCH_RETRY",JSON.stringify(await read()));if(i===1)throw e;await waitMovementReady(p);}
 }
}
async function study(id){
 await lessonOpen();
 const lesson=LESSONS.find(l=>l.id===id);assert((await p.locator("#lessonBody").innerText()).includes(lesson.title));
 for(const st of lesson.stages.slice(0,7))for(const action of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order)await tapLessonAction(p,action);
 assert.equal((await saved()).lessonProgress.records[id].stage,7);assert(await p.locator("[data-physical-requirement='potion']").isVisible());assert.equal(await p.locator("[data-lesson-action='"+lesson.stages[7].correct+"']").count(),0);
 await premiumCapture(p,"00-gate-"+field);await tapLessonAction(p,"potion-lab-return");await ready();assert.equal((await lab()).lesson,id);
}
async function assess(id){
 await lessonOpen();
 assert.equal(await p.locator("[data-physical-requirement='potion']").count(),0);await tapLessonAction(p,LESSONS.find(l=>l.id===id).stages[7].correct);assert.equal((await saved()).lessonProgress.records[id].stage,8);
 await p.locator("#lessonDialog header button").tap();await waitMovementReady(p);
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();await study(POTION_INFUSION_ID);
 const origins=(await lab()).demonstration.objects;
 await step(POTION_ACTORS.card,1);await wrong(POTION_ACTORS.b,1);
 await touchWalk(-12.15,-10.356);await touchWalk(-12.15,-6.712);await step(POTION_ACTORS.a,2);assert.equal((await lab()).carrying,"a");
 await step(POTION_ACTORS.pot,3);assert((await lab()).demonstration.placed);assert(!(await lab()).demonstration.active);
 await step(POTION_ACTORS.pot,4,false);assert((await lab()).demonstration.active&&(await lab()).demonstration.motes);
 await nativeSetup();await shot("01-infusao-modelo-motes-suaves");await mobileSetup();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert((await lab()).demonstration.active);
 await touchWalk(-14.94,-10.356);await step(POTION_ACTORS.gauge,5);assert((await lab()).demonstration.verified);
 await touchWalk(-14.94,-10.356);await step(POTION_ACTORS.pot,6);assert(!(await lab()).demonstration.active&&!(await lab()).demonstration.motes);
 await step(POTION_ACTORS.a,7);assert.deepEqual((await lab()).demonstration.objects.a,origins.a);
 await step(POTION_ACTORS.card,8);assert((await lab()).demonstration.archived);await nativeSetup();await shot("02-infusao-ficha-arquivada");await mobileSetup();
 await touchWalk(-12.15,-6.712);await touchWalk(-12.15,-8.6);await assess(POTION_INFUSION_ID);
 field="glowStep";await study(POTION_GLOW_ID);const origin=(await lab()).demonstration.objects,rest=(await lab()).demonstration.emission;
 await step(POTION_ACTORS.card,1);await wrong(POTION_ACTORS.a,1);
 await touchWalk(-12.15,-6.712);await touchWalk(-12.15,-10.356);await step(POTION_ACTORS.b,2);assert.equal((await lab()).carrying,"b");
 await step(POTION_ACTORS.pot,3);assert((await lab()).demonstration.placed);
 await step(POTION_ACTORS.pot,4,false);assert((await lab()).demonstration.active);assert.notEqual((await lab()).demonstration.emission,rest);
 await nativeSetup();await shot("03-brilho-anel-emissao-local");await mobileSetup();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert((await lab()).demonstration.active);
 await touchWalk(-14.94,-10.356);await step(POTION_ACTORS.gauge,5);assert((await lab()).demonstration.verified);
 await touchWalk(-14.94,-10.356);await step(POTION_ACTORS.pot,6);assert(!(await lab()).demonstration.active);assert.equal((await lab()).demonstration.emission,rest);
 await nativeSetup();await shot("04-brilho-anel-repouso");await mobileSetup();
 await step(POTION_ACTORS.pot,7,false);assert.equal((await lab()).carrying,"b");await step(POTION_ACTORS.b,8);assert.deepEqual((await lab()).demonstration.objects.b,origin.b);
 await step(POTION_ACTORS.card,9);assert((await lab()).demonstration.archived);
 await touchWalk(-12.15,-6.712);await touchWalk(-12.15,-8.6);await assess(POTION_GLOW_ID);
 const mastered=(await saved()).lessonProgress;assert.deepEqual(mastered.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13,lavenderStep:8,solarStep:8,orderStep:11,mixStep:6,timeStep:8,infusionStep:8,glowStep:9});
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);assert.deepEqual(JSON.parse(await readFile(await download.path())).records[1].lessonProgress,mastered);
 await p.locator("#journey form button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await saved()).lessonProgress,mastered);
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="potions"]').tap();
 for(const [id,name] of [[POTION_INFUSION_ID,"Infusão Calmante de Lavanda Lunar"],[POTION_GLOW_ID,"Poção de Brilho Suave"]]){
   const card=p.locator('[data-potion-practice="'+id+'"]');assert.equal(await card.getAttribute("data-status"),"registered");assert((await card.innerText()).includes(name));assert((await card.innerText()).includes("não uma receita completa"));
 }
 assert.equal(await p.locator('[data-potion-practice][data-status="registered"]').count(),10);assert.equal(await p.locator('.grim-unknown-grid .grim-card').count(),7);
 await p.locator("#bookClose").tap();
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.estimatedSceneResourceMiB<=105&&perf.activeLights<=3);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("POTION_09_10_REAL_TOUCH_SEALED_INFUSION_GLOW_RING_RESTORE_ASSESSMENT_SAVE_PASS",JSON.stringify({moves:moves.length,perf:{draws:perf.drawCalls,mib:perf.estimatedSceneResourceMiB,lights:perf.activeLights}}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,evidence,errors,external},null,2));await context.close();await browser.close();}
