// Real campaign-route regression from authorized portable meal checkpoints.
// No future staff fixture, debug teleport, clock mutation, or forced seating.
import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {emptyLessonProgress} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-faculty-banquet-campaign";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const errors=[],external=[],reports=[];
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,arrivalDayClosed:true};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});}
async function ready(page,room){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>3;},room,{timeout:90000});await waitMovementReady(page);}
const snapshot=page=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,cam=d.camera,scene=cam.getScene(),story=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return{room:d.room,position:{x:p.x,y:p.y,z:p.z},blocked:d.getCollisionProbe(p.x,p.z).blocked,nearby:d.getNearbyActor(),population:d.getPopulationStatus(),telemetry:d.telemetry(),sector:d.getSectorStatus(),story,wallet:JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")),vitals:window.__auroraPlayerVitals.get(),hiddenReceptionVertices:scene.meshes.filter(m=>m.name.startsWith("Térreo • ")).reduce((n,m)=>{const data=m.getVerticesData("position");if(!data)return n;for(let k=1;k<data.length;k+=3)if(data[k]<-900)n++;return n;},0)};});
async function walk(context,page,target,limit=90000){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38;
 const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,blocked:d.getCollisionProbe(p.x,p.z).blocked};});
 const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});const first=await read();let prior=first,best=Infinity,stalled=0,moves=0;await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{const start=Date.now();while(Date.now()-start<limit){const q=await read(),dx=target.x-q.x,dz=target.z-q.z,n=Math.hypot(dx,dz);assert(!q.blocked);if(n<.25)return {first,last:q,moves,target};if(n<best-.015){best=n;stalled=0;}else if(++stalled>95)throw Error("Walk stalled "+JSON.stringify({q,target}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.94,Math.max(.33,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.4);prior=next;moves++;}throw Error("Faculty route timeout "+JSON.stringify({target,prior}));}finally{await send("touchEnd",[]);await cdp.detach();}
}
function verify(s,block){
 assert.equal(s.room,"academic-floor-2");assert.equal(s.story.actionBlockIndex,block);assert(!s.blocked);const p=s.population;
 assert.equal(p.facultySeats.length,71);assert.equal(p.facultySeats.filter(a=>a.category==="current").length,40);assert.equal(p.facultySeats.filter(a=>a.category==="future-mestres").length,11);assert.equal(p.facultySeats.filter(a=>a.category==="future-especialistas").length,20);
 const scheduled=p.facultySeats.filter(a=>a.scheduled);assert.equal(scheduled.length,37);assert(scheduled.some(a=>a.personId==="director")&&scheduled.some(a=>a.personId==="veyr"));assert(!scheduled.some(a=>a.personId==="elowen"));assert(scheduled.some(a=>a.personId===(block===5?"staff-ivena-salgueiral":"staff-noemi-alvarenga")));assert(!scheduled.some(a=>a.personId===(block===5?"staff-noemi-alvarenga":"staff-ivena-salgueiral")));
 assert.equal(p.active.length,8);assert.equal(new Set(p.active.map(a=>a.id)).size,p.active.length);assert(p.active.some(a=>a.id==="director"&&a.seated));assert(p.active.some(a=>a.id==="veyr"&&a.seated));assert(p.active.filter(a=>a.seated).every(a=>a.routine==="eat"&&!a.moving));
 assert.equal(p.facultyLOD.count,29);assert.equal(p.facultyLOD.batches,1);assert(p.facultyLOD.ids.every(id=>!p.active.some(a=>a.id===id)));
 assert(s.telemetry.drawCalls<=150&&s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105);assert.equal(s.vitals.hp,100);
}
try{
for(const block of [5,10]){
 const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true}),page=await context.newPage();observe(page);const moves=[];let report={block,moves};
 try{
  const story={...base,actionBlockIndex:block,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:0,period:block,archivedNight:false},academicAccess:access,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
  const pos={version:1,room:"academic-floor-2",x:0,z:-26.5},records=[pos,story,wallet,{version:1,hp:100,maxHp:100},null];
  validatePortableJourney({format:"Aurora.1",records});
  const plan=academicPlan(pos.room,academicStateFromSave(story,wallet)),room=plan.rooms.find(r=>r.kind==="banquet");assert(!academicBlocked(plan.id,pos.x,pos.z,plan));
  const points=[{x:0,z:-37.4},{x:0,z:room.monumental.legacyMinZ+2.85},{x:8.3,z:room.monumental.legacyMinZ+2.85},{x:8.3,z:room.monumental.legacyMinZ-3.6},{x:0,z:room.monumental.legacyMinZ-3.6},{x:0,z:-74.7}];
  // Every movement waypoint and line between them is an actual open route.
  let last=pos;for(const pt of points){for(let i=0;i<=100;i++){let t=i/100;assert(!academicBlocked(plan.id,last.x+(pt.x-last.x)*t,last.z+(pt.z-last.z)*t,plan));}last=pt;}
  await page.addInitScript(records=>{if(localStorage.getItem("aurora-pilot-v1"))return;const keys=["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1","aurora-rpg-vitals-v1"];for(let i=0;i<4;i++)localStorage.setItem(keys[i],JSON.stringify(records[i]));},records);
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,pos.room);assert.equal((await snapshot(page)).story.actionBlockIndex,block);
  for(const pt of points)moves.push(await walk(context,page,pt));
  const seated=await snapshot(page);verify(seated,block);report.seated=seated;assert.equal(academicLocation(plan.id,seated.position.x,seated.position.z,plan).id,room.id);
  await page.screenshot({path:out+"/meal-"+block+"-mobile.png"});
  if(process.env.AURORA_NATIVE_SHOTS==="1"){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,"meal-"+block+"-native");await page.setViewportSize({width:844,height:390});}
  await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await download.path(),"utf8"));validatePortableJourney(exported);assert(Math.hypot(exported.records[0].x-seated.position.x,exported.records[0].z-seated.position.z)<.1);assert.equal(exported.records[1].actionBlockIndex,block);await writeFile(out+"/meal-"+block+"-export.json",JSON.stringify(exported,null,2));await page.locator("#journey form button").tap();await page.reload({waitUntil:"domcontentloaded"});await ready(page,pos.room);
  const restored=await snapshot(page);verify(restored,block);assert(Math.hypot(restored.position.x-seated.position.x,restored.position.z-seated.position.z)<.12);assert.deepEqual(restored.story.academicAccess,seated.story.academicAccess);assert.deepEqual(restored.story.lessonProgress,seated.story.lessonProgress);assert.deepEqual(restored.story.narrativeProgress,seated.story.narrativeProgress);report.restored=restored;
  // Actual walking exit from banquet and from floor via the existing stairs.
  for(const pt of [...points.slice(0,-1).reverse(),pos,{x:0,z:5.6},{x:-2.25,z:5.6}])moves.push(await walk(context,page,pt));
  await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-return",null,{timeout:30000});await page.locator("#touchInteract").tap();await ready(page,"hall");const hall=await snapshot(page);
  assert.equal(hall.story.actionBlockIndex,block);assert(hall.hiddenReceptionVertices>0);assert.equal(hall.sector.lastAcademicDisposal.remainingChildren,0);assert(!hall.population?.active?.some(a=>["director","veyr"].includes(a.id)));assert.deepEqual(hall.story.academicAccess,story.academicAccess);report.hall=hall;reports.push(report);
 }catch(error){report.failure=String(error);try{report.failureState=await snapshot(page);await page.screenshot({path:out+"/failure-"+block+".png"});}catch{}reports.push(report);throw error;}
 finally{await context.close();await writeFile(out+"/metrics.json",JSON.stringify({reports,errors,external},null,2));}
}
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("FACULTY_CRESCENT_71_REAL_MEALS_37_CURRENT_8_DETAIL_LOD_SAVE_EXIT_UNIQUE_DIRECTION_PASS",JSON.stringify(reports.map(r=>({block:r.block,moves:r.moves.length,draws:r.seated.telemetry.drawCalls,lights:r.seated.telemetry.activeLights,mib:r.seated.telemetry.estimatedSceneResourceMiB,hiddenReceptionVertices:r.hall.hiddenReceptionVertices}))));}finally{await browser.close();}
