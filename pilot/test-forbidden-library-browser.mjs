import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {DISSIPATIO_LIBRARY_PATTERN} from "./src/dissipatio-ambient.js";
import {FORBIDDEN_SECTOR,FORBIDDEN_GHOST,FORBIDDEN_IDS,detectedByPatrol} from "./src/forbidden-library.js";
import {trailFixture} from "./trail-fixture.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-forbidden-library";await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=trailFixture(),story=structuredClone(f.story),wallet=f.wallet;
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=14))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=fixtureAction(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
const locked=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(story,wallet)),north=locked.rooms.find(r=>r.id==="biblioteca_central").minZ;
const spawn={x:0,z:-36};assert(!academicBlocked(locked.id,spawn.x,spawn.z,locked));
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet,spawn,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:sector,x:spawn.x,z:spawn.z}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,spawn,sector:FORBIDDEN_SECTOR});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const requireDiscipline=process.env.AURORA_REQUIRE_DETENTION==="1";
async function verifyDiscipline(){const st=await saved(),n=st.narrativeProgress.forbiddenLibrary.infraction;if(!requireDiscipline)return n;const receipts=st.detentionProgress.receipts.filter(r=>r.offenseId.startsWith("forbidden-library:"));assert.equal(receipts.length,n);assert.equal(receipts.reduce((v,r)=>v+r.penalty,0),n*5);assert.deepEqual(receipts.map(r=>r.offenseId),Array.from({length:n},(_,i)=>"forbidden-library:attempt-"+(i+1)));return n;}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,y:d.player.position.y,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),dialog:d.dialogOpen,forbidden:d.getForbiddenLibrary()};});
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-6";},undefined,{timeout:90000});await waitMovementReady(page);}
async function close(){
 const button=page.locator("#dialogClose");
 for(let i=0;i<4;i++){if(!(await page.evaluate(()=>window.__auroraDebug.dialogOpen)))break;await button.waitFor({state:"visible"});await button.tap();
   try{await page.waitForFunction(()=>!window.__auroraDebug.dialogOpen,undefined,{timeout:3000});break;}catch(error){if(i===3)throw error;}
 }
 await waitMovementReady(page);
}
let plan=locked;const blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
function clear(a,b){const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.1));for(let k=0;k<=n;k++){if(blocked(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;}return true;}
function path(start,target){
 if(clear(start,target))return [target];
 const step=.5,round=x=>Math.round(x/step),key=(x,z)=>x+","+z,a=[round(start.x),round(start.z)],b=[round(target.x),round(target.z)],q=[a],prev=new Map([[key(...a),null]]);let goal;
 for(let i=0;i<q.length&&i<25000;i++){const [x,z]=q[i];if(Math.hypot(x-b[0],z-b[1])<=1&&clear({x:x*step,z:z*step},target)){goal=[x,z];break;}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=key(nx,nz);if(prev.has(k)||blocked(nx*step,nz*step)||blocked((x+nx)*step/2,(z+nz)*step/2))continue;prev.set(k,[x,z]);q.push([nx,nz]);}}
 assert(goal,"no legal route "+JSON.stringify({start,target}));const pts=[];for(let at=goal;at;at=prev.get(key(...at)))pts.push({x:at[0]*step,z:at[1]*step});pts.reverse();pts.push(target);
 const compact=[];let last=start;for(let i=1;i<pts.length;){let j=i;while(j+1<pts.length&&clear(last,pts[j+1]))j++;compact.push(pts[j]);last=pts[j];i=j+1;}return compact;
}
async function walk(x,z,tol=.22){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<1200;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(q.dialog){moves.push({caughtAt:q});return false;}if(n<=tol){moves.push({start,to:q,target:[x,z]});return true;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>100)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.31*Math.max(1,next.frame-prior.frame)+.10);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function go(x,z){const q=await read();for(const p of path(q,{x,z}))if(!(await walk(p.x,p.z)))return false;return true;}
async function ghost(){for(let i=0;i<20;i++){const q=await read(),g=(await page.evaluate(()=>window.__auroraDebug.getGhostManifestations()?.active??[])).find(a=>a.id===FORBIDDEN_GHOST);if(q.actor===FORBIDDEN_GHOST)return;if(!g){assert(await go(0,-36));continue;}const d=Math.hypot(q.x-g.x,q.z-g.z),t={x:g.x+(q.x-g.x)/Math.max(.01,d)*.55,z:g.z+(q.z-g.z)/Math.max(.01,d)*.55};await go(t.x,t.z);}throw Error("Guardian approach failed");}
async function shot(name){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,name);captures.push(name);await page.setViewportSize({width:844,height:390});}
async function nearCamera(){await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="near"&&!s.transition;},null,{timeout:30000});}
async function resetIfCaught(){const q=await read();if(q.dialog)await close();if(q.forbidden.record?.retreat){assert(await go(0,north+1));await page.waitForFunction(()=>!window.__auroraDebug.getForbiddenLibrary().record.retreat,null,{timeout:15000});await verifyDiscipline();return true;}return false;}
// A patrol may catch Gabriel during the final touch-release/arrival frame.
// Do not treat a completed route as success while a retreat is outstanding.
// Retry the real route and preserve every genuine infraction/receipt.
async function approachAndInteract(anchor,id,success){
 for(let i=0;i<6;i++){
  if(await resetIfCaught())continue;
  if(!await go(anchor.x,anchor.z)){await resetIfCaught();continue;}
  await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id||window.__auroraDebug.getForbiddenLibrary().record.retreat,id,{timeout:15000});
  if(await resetIfCaught())continue;
  await page.locator("#touchInteract").tap();
  await page.waitForFunction(success,null,{timeout:15000});
  if((await read()).forbidden.record.retreat){await resetIfCaught();continue;}
  return;
 }
 throw Error("Protected route not yet completed: "+id);
}
async function inspectRelic(d){
 const standingZ=d.floor===plan.forbidden.height?d.zone.maxZ-.25:d.zone.minZ+.30;
 let reached=false;
 for(let i=0;i<6&&!reached;i++){
   reached=await go(d.anchor.x,standingZ)&&await go(d.anchor.x,d.anchor.z);
   if(!reached)await resetIfCaught();
 }
 assert(reached,"physical artifact route did not complete "+d.id);
 assert(Math.abs((await read()).y-d.floor)<.14);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,d.id,{timeout:15000});
 const before=(await read()).forbidden.relics.find(a=>a.id===d.id);
 assert(before.visible&&before.meshes>0&&before.triangles>0);
 await page.waitForFunction(({id,position,rotation,accent})=>{
  const a=window.__auroraDebug.getForbiddenLibrary().relics.find(a=>a.id===id);
  return !!a?.visible&&JSON.stringify([a.position,a.rotation,a.accent])!==JSON.stringify([position,rotation,accent]);
 },before,{timeout:15000});
 const state=(await saved()).narrativeProgress.forbiddenLibrary;
 await shot(d.id+"-classic");
 await nearCamera();await shot(d.id+"-third-person");
 // Use the public touch-look control to frame the relic beside Gabriel
 // instead of hiding the artifact directly behind his head.
 const cdp=await context.newCDPSession(page);
 // Find an unobscured portion of the actual render canvas, not a fixed
 // coordinate that may be under a responsive HUD element. Await a visible
 // game frame per real touch delta rather than coalescing eight movements.
 const start=await page.evaluate(()=>{const canvas=document.getElementById("renderCanvas"),r=canvas.getBoundingClientRect();for(const fx of [.50,.55,.60,.45])for(const fy of [.63,.60,.57]){const x=r.x+r.width*fx,y=r.y+r.height*fy;if(document.elementFromPoint(x,y)===canvas&&document.elementFromPoint(x+96,y-144)===canvas)return {x,y};}return null;});
 assert(start,"No unoccluded touch-look path on the real canvas");
 const cameraBefore=await page.evaluate(()=>window.__auroraDebug.getCameraModeStatus());
 try{
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{...start,id:1}]});
  for(let i=1;i<=8;i++){const frame=await page.evaluate(()=>window.__auroraDebug.frameCount);await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:start.x+i*12,y:start.y-i*18,id:1}]});await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,frame,{timeout:15000,polling:30});}
 }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 try{await page.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c.mode==="near"&&!c.transition&&c.beta<1.18;},null,{timeout:15000});}
 catch(error){console.log("RELIC_TOUCH_LOOK_FAILURE",JSON.stringify({id:d.id,start,before:cameraBefore,after:await page.evaluate(()=>window.__auroraDebug.getCameraModeStatus())}));throw error;}
 await shot(d.id+"-detail");
 await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();
 await page.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c.mode==="classic"&&!c.transition;},null,{timeout:30000});
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,d.id,{timeout:15000});
 await page.locator("#touchInteract").tap();
 await page.waitForFunction(({label,message})=>document.querySelector("#spellResultLabel")?.textContent===label&&document.querySelector("#dialogText")?.textContent===message,{label:d.label,message:d.message},{timeout:15000});
 await close();assert.deepEqual((await saved()).narrativeProgress.forbiddenLibrary,state,"inspection must not alter quest state");
 const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
 console.log("REAL_RELIC_INSPECTED",JSON.stringify({id:d.id,label:d.label,position:(await read()).y,tele}));
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await saved()).narrativeProgress.forbiddenLibrary);await ghost();
 await page.locator("#touchInteract").tap();await page.locator("#forbidden-index-accept").tap();await page.locator("#dialogClose").waitFor({state:"visible"});await close();
 const current=await saved();assert.equal(current.narrativeProgress.forbiddenLibrary.stage,1);console.log("GHOST_ACCEPTED");plan=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(current,wallet));assert(plan.forbidden);
 const f=plan.forbidden;const dense=f.boxes.filter(b=>b.id.includes("dense-shelf")).length===60;assert(await go(0,north+1));await shot("forbidden-entry-stairs");
 assert(await go(0,north-10.5));assert((await read()).y < -2.85);assert(await go(f.anchors.lamp.x,f.anchors.lamp.z));await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,FORBIDDEN_IDS.lamp,{timeout:15000});await page.locator("#magic").tap();await close();assert.equal((await saved()).narrativeProgress.forbiddenLibrary.stage,2);console.log("DESCENT_3M_LUMEN_PASS");
 const annexTele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(annexTele.drawCalls<=150&&annexTele.activeLights<=3&&annexTele.estimatedSceneResourceMiB<=105);console.log("ANNEX_BUDGET",JSON.stringify(annexTele));await shot("forbidden-library-classic");await nearCamera();await shot("forbidden-library-third-person");await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="classic"&&!s.transition;},null,{timeout:30000});
 if(dense){
   let rear=false;for(let i=0;i<6&&!rear;i++){rear=await go(0,north-43);if(!rear)await resetIfCaught();}
   assert(rear,"rear lower archive is inaccessible");assert(Math.abs((await read()).y-f.height)<.14);
   const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
   console.log("DENSE_LOWER_REAR_PHYSICAL_PASS",JSON.stringify(tele));await shot("forbidden-dense-lower-classic");await nearCamera();await shot("forbidden-dense-lower-third-person");await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="classic"&&!s.transition;},null,{timeout:30000});
 }
 for(const d of f.relics?.filter(d=>d.floor===f.height)??[])await inspectRelic(d);
 // Explore the newly connected upper gallery using physical controls.
 // Genuine guard catches still require walking back out and trying again.
 let upper=false;
 for(let i=0;i<6&&!upper;i++){
   const approach=await go(f.riseStart-.8,f.stairZ);
   if(!approach){await resetIfCaught();continue;}
   const ground=await read();assert(Math.abs(ground.y-f.height)<.12);
   upper=await go(23.5,f.stairZ);
   if(!upper)await resetIfCaught();
 }
 assert(upper,"physical second-storey route did not complete");assert(Math.abs((await read()).y-f.upperHeight)<.14);
 console.log("UPPER_PHYSICAL_STAIR_PASS",JSON.stringify({floor:f.height,upper:f.upperHeight}));
 assert(await go(23.5,f.north-17.4));const upperPos=await read();assert(Math.abs(upperPos.y-f.upperHeight)<.14);
 const upperTele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(upperTele.drawCalls<=150&&upperTele.activeLights<=3&&upperTele.estimatedSceneResourceMiB<=105);
 const flights=upperPos.forbidden.flying;assert(flights.count===7&&flights.active>0);await page.waitForFunction(q=>JSON.stringify(window.__auroraDebug.getForbiddenLibrary().flying.positions)!==JSON.stringify(q),flights.positions,{timeout:15000});assert((await read()).forbidden.flying.visibleMeshes>0);console.log("UPPER_FLYING_BOOKS_REAL_MESH_PASS",JSON.stringify({flight:(await read()).forbidden.flying,tele:upperTele}));
 await shot("forbidden-expanded-upper-classic");await nearCamera();await shot("forbidden-expanded-upper-third-person");await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="classic"&&!s.transition;},null,{timeout:30000});
 if(dense){
   assert(await go(25.25,north-45.9),"rear upper archive is inaccessible");assert(Math.abs((await read()).y-f.upperHeight)<.14);
   const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
   console.log("DENSE_UPPER_REAR_PHYSICAL_PASS",JSON.stringify(tele));await shot("forbidden-dense-upper-classic");await nearCamera();await shot("forbidden-dense-upper-third-person");await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="classic"&&!s.transition;},null,{timeout:30000});
 }
 for(const d of f.relics?.filter(d=>d.floor===f.upperHeight)??[])await inspectRelic(d);
 await page.reload({waitUntil:"domcontentloaded"});await ready();assert(Math.abs((await read()).y-f.upperHeight)<.14);assert.equal((await read()).forbidden.record.stage,2);console.log("UPPER_SAVE_RELOAD_HEIGHT_PASS");
 assert(await go(23.5,f.stairZ));assert(await go(f.riseStart-.8,f.stairZ));assert(Math.abs((await read()).y-f.height)<.14);console.log("UPPER_PHYSICAL_DESCENT_PASS");
 // No scripted patrol manipulation. If caught, walk back physically and retry.
 await approachAndInteract(f.anchors.echo,FORBIDDEN_IDS.echo,()=>window.__auroraDebug.getForbiddenLibrary().record.retreat||!!document.querySelector("[data-forbidden-echo]"));
 for(let round=0;round<2;round++){const symbol=round===0?"◇":"⊙";await page.waitForFunction(({round,symbol})=>document.querySelector("#narrativeChoices p")?.textContent.includes("Referência "+(round+1)+"/2: "+symbol),{round,symbol},{timeout:15000});for(let j=0;j<3;j++)await page.locator("[data-forbidden-echo]:not([disabled])").filter({hasText:symbol}).first().tap();}
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});await drawGesture(page,modal.locator(".gesture-board"),traceSample(DISSIPATIO_LIBRARY_PATTERN));await modal.locator(".gesture-controls button[data-lesson-action]").tap();
 await page.waitForFunction(()=>window.__auroraDebug.getForbiddenLibrary().record.stage===3,null,{timeout:30000});await close();console.log("DISSIPATIO_PASS");
 await approachAndInteract(f.anchors.folio,FORBIDDEN_IDS.folio,()=>window.__auroraDebug.getForbiddenLibrary().record.retreat||window.__auroraDebug.getForbiddenLibrary().record.stage===4);await close();assert.equal((await saved()).narrativeProgress.forbiddenLibrary.stage,4);console.log("MANUSCRIPT_PASS");await shot("forbidden-index-manuscript");
 await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).forbidden.record.stage,4);await verifyDiscipline();assert((await read()).y< -2.85);
 let returned=false;for(let i=0;i<6&&!returned;i++){returned=await go(0,north+1);if(!returned)await resetIfCaught();}assert(returned);
 assert((await read()).y===0);console.log("RELOAD_ASCENT_PASS");await ghost();await page.locator("#touchInteract").tap();await page.locator("#forbidden-index-return").tap();await close();assert.equal((await saved()).narrativeProgress.forbiddenLibrary.stage,5);
 await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const packet=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(packet));assert.equal(packet.records[1].narrativeProgress.forbiddenLibrary.stage,5);const catches=await verifyDiscipline();if(requireDiscipline){assert(catches>0,"Real patrol receipt proof requires a caught attempt; all samples retained.");assert.deepEqual(packet.records[1].detentionProgress,(await saved()).detentionProgress);}
 const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("FORBIDDEN_LIBRARY_FULL_REAL_GHOST_STAIRS_STEALTH_DISSIPATIO_MANUSCRIPT_RETURN_PORTABLE_PASS",JSON.stringify({moves:moves.length,tele}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external,last:await read().catch(()=>null)},null,2));await context.close();await browser.close();}
