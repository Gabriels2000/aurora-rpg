// Genuine touch/keyboard movement and original dialogs. Only the pre-existing
// lessons and permissions are restored from a validated structural fixture.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {protectedGardenDistricts} from "./src/wildlife-annex-access.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:emptyAcademicAccess(),lessonProgress:emptyLessonProgress()};
for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["garden","greenhouse-1"],["academic-floor-4","academic-info-sala_de_magia_i"]]){
 const r=grantAcademicAccess(story.academicAccess,{...story,prepared:true},{sectorId,actorId});assert(r.changed);story.academicAccess=r.progress;
}
const incomplete=structuredClone(story);
for(const id of ["y1_criaturas_intro_01","y1_herbologia_01","y1_defesa_mistica_01"]){
 const lesson=LESSONS.find(l=>l.id===id);for(const s of lesson.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(story.lessonProgress,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);story.lessonProgress=r.progress;}
}
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-protected-garden-native";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const samples=[],errors=[],external=[];let ctx,page;
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,y:p.y,fx:f.x,fz:f.z,room:d.room,frame:d.frameCount,actor:d.getNearbyActor(),district:d.getDistrictStatus(),telemetry:d.telemetry()};});
async function ready(room){await page.waitForFunction(r=>{const d=window.__auroraDebug,s=window.__auroraAssetStatus?.();return d?.room===r&&d.frameCount>5&&s?.courtyardLoaded&&s?.protagonistLoaded&&!s.fatal;},room,{timeout:90000});await waitMovementReady(page);}
async function open(d,progress){await ctx?.close();ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});page=await ctx.newPage();page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 const records=[{version:1,room:"garden",x:d.gate.x,z:d.gate.z+.35},progress,wallet,null,null];validatePortableJourney({format:"Aurora.1",records});
 await page.addInitScript(r=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [i,key] of ["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1"].entries())localStorage.setItem(key,JSON.stringify(r[i]));},records);await page.goto(url,{waitUntil:"domcontentloaded"});await ready("garden");
}
async function actor(id){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});await page.locator("#touchInteract").tap();await page.locator("#dialogText").waitFor({state:"visible"});}
async function walk(x,z){
 await waitMovementReady(page);const r=await page.locator("#touch").boundingBox();assert(r);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,cdp=await ctx.newCDPSession(page);
 const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});let best=Infinity,stall=0,prior=await read(),start=prior,began=Date.now();
 await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-began<120000){
  const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);assert.equal(q.room,start.room);
  if(dist<.19){samples.push({from:[start.x,start.z],to:[q.x,q.z],room:q.room});return q;}
  if(dist<best-.015){best=dist;stall=0;}else if(++stall>65)throw Error("Protected passage stalled at "+JSON.stringify(q));
  const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.92,Math.max(.23,dist*.76+.20));
  await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000});
  const after=await read();assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1);prior=after;
 }throw Error("Protected passage timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function snap(name){const q=await read();assert(q.telemetry.activeLights<=3&&q.telemetry.estimatedSceneResourceMiB<=105&&q.telemetry.drawCalls<=150);samples.push({name,...q});await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,name);const m=JSON.parse(await readFile(out+"/"+name+".json"));assert.equal(m.render.width,1920);assert.equal(m.render.height,1080);await page.setViewportSize({width:844,height:390});await waitMovementReady(page);}
try{
 for(const d of protectedGardenDistricts){
  await open(d,incomplete);await actor(d.gate.id);assert.equal(await page.locator("#protectedGardenEnter").count(),0);assert.match(await page.locator("#dialogText").innerText(),/conclua/i);await page.locator("#dialogClose").tap();assert.equal((await read()).room,"garden");
  await open(d,story);await actor(d.gate.id);assert.equal(await page.locator("#protectedGardenEnter").count(),1);if(d.gate.additional)assert.match(await page.locator("#dialogText").innerText(),/perigosa/i);
  await page.locator("#protectedGardenEnter").tap();await ready(d.id);let q=await read();assert(q.z>Math.abs(d.plan.bounds.maxZ)-5);await snap(d.id+"-entry");
  await walk(0,5);await snap(d.id+"-midbridge");
  await page.locator("#journeyButton").tap();const [file]=await Promise.all([page.waitForEvent("download",{timeout:30000}),page.locator("#exportSave").tap()]);
  const packet=validatePortableJourney(JSON.parse(await readFile(await file.path())));assert.equal(packet.records[0].room,d.id);assert(Math.abs(packet.records[0].z-5)<.4);
  await page.reload({waitUntil:"domcontentloaded"});await ready(d.id);assert(Math.abs((await read()).z-5)<.4);
  await walk(0,-14);await snap(d.id+"-inhabited");
  await walk(d.ret.x,d.ret.z);await actor(d.ret.id).catch(async()=>{await ready("garden");});await ready("garden");const returned=await read();assert(Math.hypot(returned.x-d.returnSpawn.x,returned.z-d.returnSpawn.z)<.4);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("TWO_PROTECTED_GARDEN_REAL_BRIDGE_TOUCH_WARNING_SAVE_ROUNDTRIP_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await ctx?.close();await browser.close();}
