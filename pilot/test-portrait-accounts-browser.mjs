// Authorized prior Chapter 4 checkpoint. All portrait objectives are
// completed via actual player movement, dialogue controls and portable save.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {portraitAccountsFixture} from "./portrait-accounts-fixture.mjs";
import {CONTRADICTION_ACTORS,PORTRAIT_SOURCE,PORTRAIT_MISSION} from "./src/lote8-year1-mission-portraits.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_PORTRAIT_ACCOUNTS_ARTIFACTS||"portrait-accounts-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=portraitAccountsFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="hall"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(p);};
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

const [a,bActor]=CONTRADICTION_ACTORS;
const toEast=async()=>{await walk(-26.5,-39.5,.17);await walk(-22.5,-39.5,.16);await walk(-12.5,-39.5,.16);await walk(12.5,-39.5,.16);await walk(17.5,-39.5,.16);await walk(19.5,-46.6,.16);await walk(27.6,-46.6,.16);};
const toWest=async()=>{await walk(19.5,-46.6,.16);await walk(17.5,-39.5,.16);await walk(12.5,-39.5,.16);await walk(-12.5,-39.5,.16);await walk(-22.5,-39.5,.16);await walk(-26.5,-39.5,.16);};
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert(!(await saved()).narrativeProgress.portraitAccounts);
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch04"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();
 await p.locator('[data-campaign-focus="'+PORTRAIT_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 assert.equal((await saved()).campaignProgress.focus,PORTRAIT_MISSION);
 // Flexible order: second actual frame, then first.
 await walk(bActor.x,bActor.z,.18);await act(bActor.id);assert.equal((await saved()).narrativeProgress.portraitAccounts.heard.length,1);steps.push("second-frame");await shot("01-segunda-moldura");await close();
 await walk(a.x,a.z,.16);await act(a.id);assert.deepEqual((await saved()).narrativeProgress.portraitAccounts.heard,[bActor.id,a.id]);steps.push("first-frame");await shot("02-primeira-moldura");await close();
 await toEast();await act(PORTRAIT_SOURCE);assert((await saved()).narrativeProgress.portraitAccounts.source);steps.push("source");await shot("03-fonte-arquitetos");
 const select=(id,value)=>p.locator('[data-portrait-account="'+id+'"]').selectOption(value);
 await select("first","mark-first");await select("second","corridor-first");await select("conclusion","author");await p.locator("#portraitAccountSubmit").tap();assert(!(await saved()).narrativeProgress.portraitAccounts.answer);await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert((await saved()).narrativeProgress.portraitAccounts.source);await act(PORTRAIT_SOURCE);
 await select("first","mark-first");await select("second","corridor-first");await select("conclusion","insufficient");await p.locator("#portraitAccountSubmit").tap();const final=await saved();assert(final.narrativeProgress.portraitAccounts.answer);steps.push("verified");await shot("04-divergencia-registrada");await close();
 await act(PORTRAIT_SOURCE);assert.match(await p.locator("#dialogText").innerText(),/já está registrada/);await close();
 // Return by the same genuine gallery passages; the original portrait now
 // recognizes the comparison. No doorway or passphrase was granted.
 await toWest();await walk(bActor.x,bActor.z,.16);await act(bActor.id);assert.match(await p.locator("#dialogText").innerText(),/Lembro da nossa comparação/);assert.deepEqual((await saved()).narrativeProgress.portraitAccounts,final.narrativeProgress.portraitAccounts);steps.push("future-comment");await shot("05-comentario-posterior");await close();
 assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);assert(!final.narrativeProgress.portraitPassage);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);
 const exported=JSON.parse(await readFile(await download.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.portraitAccounts,final.narrativeProgress.portraitAccounts);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);assert.equal(exported.records[2].studentCoins,f.wallet.studentCoins);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("PORTRAIT_ACCOUNTS_REAL_TOUCH_TWO_FRAMES_SOURCE_RETURN_MEMORY_RELOAD_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
