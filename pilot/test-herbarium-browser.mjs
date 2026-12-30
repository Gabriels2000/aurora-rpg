// Authorized prior Chapter 5 checkpoint. All three Herbarium objectives are
// completed via actual player movement, dialogue controls and portable save.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {herbariumFixture} from "./herbarium-fixture.mjs";
import {HERBARIUM_FIELDS,HERBARIUM_MISSION} from "./src/lote8-year1-mission-herbarium.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_HERBARIUM_ARTIFACTS||"herbarium-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=herbariumFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="garden"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getHerbariumStatus().actors.length===2;},null,{timeout:90000});await waitMovementReady(p);};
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
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert(!(await saved()).narrativeProgress.herbarium);
 // Player chooses the actual mission from the chronicle, not debug state.
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch05"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();
 await p.locator('[data-campaign-focus="'+HERBARIUM_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 assert.equal((await saved()).campaignProgress.focus,HERBARIUM_MISSION);
 // Production greenhouse entrance and central aisle. Verify desk cannot
 // complete or submit anything before examining the actual nearby trough.
 await walk(0,1.5);await walk(0,-3.8);await walk(-1.2,-3.8);await act("herbarium-desk");
 assert.match(await p.locator("#dialogText").innerText(),/Antes de preencher/);assert(!(await saved()).narrativeProgress.herbarium);await close();
 await walk(0,-3.8);await walk(0,-.7);await walk(1.2,-.7);await act("herbarium-observe");
 assert.equal((await saved()).narrativeProgress.herbarium.stage,"observed");steps.push("observed");
 await shot("01-observacao-calha");await close();
 // Capture the same real location in the optional normal perspective.
 await walk(0,-.7);await walk(0,-1.6);await p.keyboard.press("c");
 try{await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="near"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:7000});await shot("01b-calha-terceira-pessoa");await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:15000});}catch(e){console.log("CAMERA_SAFE_FALLBACK_AT_GREENHOUSE",await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus()));}
 await walk(0,-.7);await walk(0,-3.8);await walk(-1.2,-3.8);await act("herbarium-desk");
 const form=p.locator("#narrativeChoices");assert.equal(await form.locator("select").count(),3);
 await p.setViewportSize({width:320,height:568});assert(await p.evaluate(()=>{const n=document.querySelector("#narrativeChoices");return n.scrollWidth<=n.clientWidth+2}));
 await p.setViewportSize({width:844,height:390});assert(await p.evaluate(()=>{const n=document.querySelector("#narrativeChoices");return n.scrollWidth<=n.clientWidth+2}));
 await p.setViewportSize({width:390,height:844});await p.locator('[data-herbarium-field="name"]').selectOption("unknown");await p.locator('[data-herbarium-field="part"]').selectOption("root");await p.locator('[data-herbarium-field="location"]').selectOption("collections");
 await p.locator("#herbariumSubmit").tap();assert.match(await p.locator("#dialogText").innerText(),/não corresponde/);assert.equal((await saved()).narrativeProgress.herbarium.stage,"observed");
 for(const f of HERBARIUM_FIELDS)await p.locator('[data-herbarium-field="'+f.id+'"]').selectOption(f.correct);
 await p.locator("#herbariumSubmit").tap();assert.equal((await saved()).narrativeProgress.herbarium.stage,"draft");steps.push("draft");await shot("02-ficha-conferencia");
 // Revision can be safely resumed and no field becomes a reward by itself.
 await p.locator("#herbariumRevise").tap();assert.equal((await saved()).narrativeProgress.herbarium.stage,"observed");
 for(const f of HERBARIUM_FIELDS)await p.locator('[data-herbarium-field="'+f.id+'"]').selectOption(f.correct);
 await p.locator("#herbariumSubmit").tap();await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).narrativeProgress.herbarium.stage,"draft");
 await act("herbarium-desk");await p.locator("#herbariumConfirm").tap();
 const final=await saved();assert.equal(final.narrativeProgress.herbarium.stage,"registered");steps.push("registered");await shot("03-ficha-aceita");await close();
 assert.deepEqual(final.academicAccess,f.story.academicAccess);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.narrativeProgress.botany,f.story.narrativeProgress.botany);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await act("herbarium-desk");assert.match(await p.locator("#dialogText").innerText(),/já está registrada/);assert.deepEqual((await saved()).narrativeProgress.herbarium,final.narrativeProgress.herbarium);await close();
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="bestiary"]').tap();assert((await p.locator("#grimPanel").innerText()).includes("Erva de folhas estreitas · espécime 01"));await shot("04-herbario-grimorio");await p.locator("#bookClose").tap();await waitMovementReady(p);
 await p.locator("#miniMapPanel").tap();if(await p.locator("#castleMasterOverview").getAttribute("open")===null)await p.locator("#castleMasterOverview > summary").tap();assert((await p.locator("#l8VerticalAtlas .l8-atlas-discoveries").innerText()).includes("Herbário · espécime 01 catalogado"));await p.locator("#closeCastleMap").tap();await waitMovementReady(p);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);
 const exported=JSON.parse(await readFile(await download.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.herbarium,final.narrativeProgress.herbarium);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);assert.equal(exported.records[2].studentCoins,f.wallet.studentCoins);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("HERBARIUM_REAL_TOUCH_WALK_FORM_REVISION_RELOAD_GRIMOIRE_ATLAS_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
