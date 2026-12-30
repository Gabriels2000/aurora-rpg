// Authorized prior Chapter 3 checkpoint. All four patrol objectives are
// completed via actual player movement, dialogue controls and portable save.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {patrolFixture} from "./patrol-fixture.mjs";
import {PATROL_BOARD,PATROL_MISSION,PATROL_SECTOR} from "./src/lote8-year1-mission-patrol.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_PATROL_ARTIFACTS||"patrol-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=patrolFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async room=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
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

try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(PATROL_SECTOR);
 assert(!(await saved()).narrativeProgress.patrolBriefing);
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch03"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();
 await p.locator('[data-campaign-focus="'+PATROL_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 assert.equal((await saved()).campaignProgress.focus,PATROL_MISSION);
 // Reach the rear board through the actual orientation doorway and around
 // the solid desk (no direct manipulation of position or save).
 await walk(-5.2,-8.6,.17);await walk(-5.2,-13.27,.16);await walk(f.board.x,f.board.z,.16);await act(PATROL_BOARD);
 assert.equal((await saved()).narrativeProgress.patrolBriefing.events.length,1);steps.push("board");await shot("01-quadro-ronda");
 await p.locator("#patrolHour").selectOption("22");await p.locator("#patrolRoute").selectOption("tower");await p.locator("#patrolSubmit").tap();assert.equal((await saved()).narrativeProgress.patrolBriefing.events.length,1);
 await p.locator("#patrolHour").selectOption("21");await p.locator("#patrolRoute").selectOption("court-supervised");await p.locator("#patrolSubmit").tap();assert.equal((await saved()).narrativeProgress.patrolBriefing.events.length,2);steps.push("plan");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready(PATROL_SECTOR);assert.equal((await saved()).narrativeProgress.patrolBriefing.events.length,2);
 await walk(-5.2,-13.27,.16);await walk(-5.2,-8.6,.16);await walk(-2.7,-8.6,.16);await walk(0,-8.6,.16);await walk(0,5.6,.15);await walk(-2.25,5.6,.16);await act("academic-return");await ready("hall");
 // Descend the physical west flight: regular return places the player on
 // its upper landing. Check height before/after and no portal shortcut.
 const upper=await read();assert(upper.y>2);
 await walk(-7.7,-48.65,.16);assert((await read()).y<.3);await shot("02-descida-real");
 await walk(0,-48.65,.16);await walk(0,-18.1,.16);await walk(1.7,-18.1,.16);await walk(1.7,-14.6,.16);await walk(0,-14.6,.16);await walk(0,-10.8,.16);await act("exit");await ready("court");
 // Wait location and mentor are separate physical actors.
 await walk(3.5,-9.35,.18);await walk(3.5,-2,.16);await walk(8.6,-2,.16);await walk(8.6,-.2,.18);await act("mural");assert.equal((await saved()).narrativeProgress.patrolBriefing.events.length,3);steps.push("wait");await shot("03-ponto-espera");await close();
 await walk(3.0,-.2,.18);await walk(1.4,-1.5,.18);await act("elowen");await p.locator("#patrolReview").tap();await p.locator("#patrolRequest").tap();const final=await saved();
 assert.equal(final.narrativeProgress.patrolBriefing.events.length,4);steps.push("request-reviewed");
 assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);assert.equal(final.actionBlockIndex,0);assert(!final.narrativeProgress.research.night);
 await shot("04-revisao-Elowen");await close();await act("elowen");assert(!(await p.locator("#patrolReview").isVisible()));await close();
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);
 const exported=JSON.parse(await readFile(await download.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.patrolBriefing,final.narrativeProgress.patrolBriefing);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);assert.equal(exported.records[2].studentCoins,f.wallet.studentCoins);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("PATROL_REAL_TOUCH_BOARD_PHYSICAL_STAIRS_COURTYARD_REVIEW_RELOAD_EXPORT_NO_NIGHT_GRANT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
