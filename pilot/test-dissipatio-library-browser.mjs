import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {DISSIPATIO_LIBRARY_SECTOR,DISSIPATIO_LIBRARY_ACTOR,DISSIPATIO_LIBRARY_PATTERN,dissipatioLibraryLayout} from "./src/dissipatio-ambient.js";
import {trailFixture} from "./trail-fixture.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-library-dissipatio";await mkdir(out,{recursive:true});
const f=trailFixture(),story=structuredClone(f.story),wallet=f.wallet;
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=14))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=fixtureAction(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
const plan=academicPlan(DISSIPATIO_LIBRARY_SECTOR,academicStateFromSave(story,wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),layout=dissipatioLibraryLayout(plan,blocked);assert(layout);
const a=layout.actor;const spawn=[[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]].map(([x,z])=>({x:a.x+x,z:a.z+z})).find(b=>Array.from({length:15},(_,i)=>i/14).every(t=>!blocked(b.x+(a.x-b.x)*t,b.z+(a.z-b.z)*t)));assert(spawn);
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet,spawn,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:sector,x:spawn.x,z:spawn.z}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,spawn,sector:DISSIPATIO_LIBRARY_SECTOR});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getDefensePracticeStatus(),hp:window.__auroraPlayerVitals.get(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-6";},undefined,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,yaw:d.player.rotation.y,actor:d.getNearbyActor()};});
async function walk(x,z,tol=.23){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<310;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<=tol){moves.push({start,to:q,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.28*Math.max(1,next.frame-prior.frame)+.08);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}

try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await walk(a.x,a.z);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,DISSIPATIO_LIBRARY_ACTOR,{timeout:30000});await page.locator("#touchInteract").tap();
 for(let round=0;round<2;round++){
  const symbol=round===0?"◇":"⊙";await page.waitForFunction(({round,symbol})=>document.querySelector("#narrativeChoices p")?.textContent.includes("Referência "+(round+1)+"/2: "+symbol),{round,symbol},{timeout:15000});
  if(round===0){await page.locator("[data-dissipatio-library-node]").filter({hasText:"△"}).first().tap();assert(!(await saved()).narrativeProgress?.dissipatioLibrary);}
  for(let j=0;j<3;j++){await page.locator("[data-dissipatio-library-node]:not([disabled])").filter({hasText:symbol}).first().tap();if(j<2)await page.waitForFunction(n=>document.querySelectorAll("[data-dissipatio-library-node][disabled]").length===n,j+1,{timeout:15000});}
 }
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});
 await drawGesture(page,modal.locator(".gesture-board"),traceSample(DISSIPATIO_LIBRARY_PATTERN));await modal.locator(".gesture-controls button[data-lesson-action]").tap();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress?.dissipatioLibrary?.done,null,{timeout:30000});
 await page.locator("#dialogClose").waitFor({state:"visible"});await page.locator("#dialogClose").tap();await page.waitForTimeout(1400);
 await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,"dissipatio-biblioteca-ecos-dissipados");await page.setViewportSize({width:844,height:390});
 await page.reload({waitUntil:"domcontentloaded"});await ready();assert((await saved()).narrativeProgress.dissipatioLibrary.done);assert.deepEqual((await saved()).academicAccess,story.academicAccess);
 await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert(data.records[1].narrativeProgress.dissipatioLibrary.done);
 const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DISSIPATIO_LIBRARY_REAL_TOUCH_SELECTION_TRACE_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,tele}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
