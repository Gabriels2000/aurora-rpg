// Real-touch correction, no debug mutation after the initial validated fixture. Run twice (night note, scheduled teacher).
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {runeCorrectionFixture,runeCorrectionDayFixture} from "./rune-correction-fixture.mjs";
import {CORRECTION_MISSION,CORRECTION_SECTOR,CORRECTION_STROKES,CORRECTION_TEACHER_ACTOR,CORRECTION_TEACHER,correctionLayout} from "./src/lote8-year1-mission-rune-correction.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_RUNE_CORRECTION_ARTIFACTS||"rune-correction-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const teacherMode=process.env.AURORA_CORRECTION_TEACHER==="1",f=teacherMode?runeCorrectionDayFixture():runeCorrectionFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-7"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getRuneCorrectionStatus();},null,{timeout:90000});await waitMovementReady(p);};
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};
const act=async id=>{await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});await p.locator("#touchInteract").tap();};
async function walk(x,z,tol=.24){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 let prior=await read(),start=prior,best=Infinity,stalled=0;const begin=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begin<120000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tol){moves.push({start,end:q,target:[x,z]});return;}
  if(d<best-.02){best=d;stalled=0;}else if(++stalled>100)throw Error("walk stall "+JSON.stringify({q,x,z}));
  const forward=(dx*q.fx+dz*q.fz)/d,right=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.90,Math.max(.26,d*.95+.18));await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
  await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:25});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);prior=next;
 }throw Error("walk timeout "+x+","+z+" "+JSON.stringify(await read()));}finally{await send("touchEnd",[]);}
}
async function shot(id){await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,id);await p.setViewportSize({width:390,height:844});}




const plan=academicPlan(CORRECTION_SECTOR,f.state),layout=correctionLayout(plan,(x,z)=>academicBlocked(CORRECTION_SECTOR,x,z,plan)),[example,note,practice,reference]=layout.actors;
const state=async()=> (await saved()).narrativeProgress.runeCorrection;
const status=()=>p.evaluate(()=>window.__auroraDebug.getRuneCorrectionStatus());
async function approach(actor){await walk(actor.x,actor.z,.13);await act(actor.id);}
async function routeAround(a,b){await walk(-10,a.z,.16);await walk(-10,b.z,.16);await approach(b);}
async function trace(stroke){const [x1,y1,x2,y2]=stroke,box=await p.locator("#runeCorrectionSurface").boundingBox();assert(box&&box.width>25);
 const point=i=>({x:box.x+((x1+(x2-x1)*i/12)+.36)/.72*box.width,y:box.y+((y1+(y2-y1)*i/12)+.36)/.72*box.height,id:2});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point(0)]});for(let i=1;i<=12;i++){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[point(i)]});await p.waitForTimeout(25);}await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
}
async function teacher(){
 await p.waitForFunction(id=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.id===id&&a.subject==="Caligrafia Rúnica"),CORRECTION_TEACHER,{timeout:20000});
 await walk(-10,-11.6,.15);
 for(let i=0;i<14;i++){
  const active=await p.evaluate(id=>window.__auroraDebug.getPopulationStatus().active.find(a=>a.id===id),CORRECTION_TEACHER),q=await read();
  assert(active&&active.routine==="demonstrate");
  if(q.actor===CORRECTION_TEACHER_ACTOR){await act(CORRECTION_TEACHER_ACTOR);return;}
  const d=Math.hypot(active.x-q.x,active.z-q.z);if(d<1.35){await p.waitForTimeout(300);continue;}
  await walk(active.x+(q.x-active.x)/d*1.3,active.z+(q.z-active.z)/d*1.3,.13);
 }
 throw Error("Could not approach scheduled teacher: "+JSON.stringify(await read()));
}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await state()));
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch07"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();await p.locator('[data-campaign-focus="'+CORRECTION_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 await walk(-10,-8.6,.15);await walk(-10,example.z,.15);await approach(example);assert((await state()).observed);await shot("01-lousa-incompleta");await close();steps.push("observed");
 if(teacherMode){await walk(-10,example.z,.16);await teacher();await p.locator("#runeCorrectionFeedback").tap();assert.equal((await state()).feedback.kind,"teacher");await shot("02-feedback-docente");await close();await walk(-10,-11.6,.16);await walk(-10,practice.z,.16);await approach(practice);}
 else{await routeAround(example,note);assert.equal((await state()).feedback.kind,"reference");await shot("02-nota-da-aula");await close();await routeAround(note,practice);}
 await p.locator("#runeCorrectionSurface").waitFor();steps.push("feedback");
 await trace(CORRECTION_STROKES[2]);await p.waitForFunction(()=>document.getElementById("dialogText").textContent.includes("ainda não corresponde"),null,{timeout:12000});assert.equal((await state()).traces.length,0);steps.push("wrong-trace-rejected");
 await trace(CORRECTION_STROKES[0]);await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.runeCorrection.traces.length===1);assert.equal((await status()).visibleStrokes,1);await shot("03-primeira-haste");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await state()).traces.length,1);assert.equal((await status()).visibleStrokes,1);steps.push("trace-restored");
 await act(practice.id);for(let i=1;i<3;i++){await trace(CORRECTION_STROKES[i]);await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.runeCorrection.traces.length===n,i+1,{timeout:12000});}
 assert.equal((await status()).visibleStrokes,3);steps.push("all-traced");await shot("04-vor-corrigido");await close();
 if(teacherMode){await walk(-10,practice.z,.16);await teacher();await p.locator("#runeCorrectionVerify").tap();}
 else{await routeAround(practice,reference);await p.locator("#runeCorrectionReferenceVerify").tap();}
 const corrected=await saved();assert.equal(corrected.narrativeProgress.runeCorrection.verification.kind,teacherMode?"teacher":"reference");steps.push("verified");await shot("05-conferencia");await close();
 if(!teacherMode){
  assert.deepEqual((await status()).visibleFolios,[true,false,false]);
  await routeAround(reference,note);await p.locator("#runeGuideCollect").tap();assert.deepEqual((await state()).guide,["source"]);assert.deepEqual((await status()).visibleFolios,[false,true,false]);await close();steps.push("guide-source");
  await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await state()).guide,["source"]);assert.deepEqual((await status()).visibleFolios,[false,true,false]);steps.push("guide-restored");
  await routeAround(note,practice);await p.locator("#runeGuideCollect").tap();assert.deepEqual((await state()).guide,["source","copy"]);await close();steps.push("guide-copy");
  await routeAround(practice,reference);await p.locator("#runeGuideCollect").tap();assert.deepEqual((await state()).guide,["source","copy","bound"]);assert.deepEqual((await status()).visibleFolios,[false,false,true]);await shot("06-guia-encadernado");await close();steps.push("guide-bound");
 }
 const final=await saved();
 assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);assert.equal(final.actionBlockIndex,f.story.actionBlockIndex);assert.equal(final.actionDay,f.story.actionDay);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [dl]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await dl.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.runeCorrection,final.narrativeProgress.runeCorrection);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("RUNE_CORRECTION_REAL_TOUCH_FREEHAND_WRONG_REJECTED_RELOAD_EXPORT_PASS",JSON.stringify({teacherMode,steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({teacherMode,steps,moves,errors,external},null,2));await b.close();}
