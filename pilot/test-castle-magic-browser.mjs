import {revealGrimoireText} from "./test-paged-ui-helpers.mjs";
// Actual player input after a prior engine-produced authorized checkpoint.
// Independent cases start outside the interaction radius, then walk,
// inspect, choose a spell, cast, verify physical response + restore/export.
import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {castleMagicFixture} from "./castle-magic-fixture.mjs";
import {narrativeFacts} from "./src/narrative-engine.js";
import {castleMagicAction,CASTLE_MAGIC_TARGETS} from "./src/castle-magic-progress.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {captureRefinedPhase} from "./capture-refined-phase.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CASTLE_MAGIC_ARTIFACTS||"castle-magic-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[],metrics=[];
const starts=[[30.85,-53.7],[-31.4,-55.65],[-.4,-22.6],[44.75,-34.90],[39.72,-53.8],[45.4,-54.35],[43.87,-48.67],[49.1,-35.1],[50.1,-34.35]];
const focus=(process.env.AURORA_CASTLE_MAGIC_FOCUS||"").split(",").filter(Boolean);
try{
 for(const [i,t] of CASTLE_MAGIC_TARGETS.entries()){
 if(focus.length&&!focus.includes(t.spell)&&!focus.includes(t.id))continue;
 const [x,z]=starts[i],fixture=castleMagicFixture({version:1,room:t.room,x,z});
 let initialRecord=null;
 if(t.requires.length){const facts=narrativeFacts(fixture.story,fixture.wallet);for(const id of t.requires){const req=CASTLE_MAGIC_TARGETS.find(o=>o.id===id),result=castleMagicAction(initialRecord??undefined,fixture.story.narrativeProgress.spellPractice,facts,{actor:id,spell:req.spell,type:"cast",room:req.room,position:{x:req.x,y:0,z:req.z}});assert(result.changed);initialRecord=result.record;}fixture.story.narrativeProgress.castleMagic=initialRecord;}
 const expectedRecord=[...(initialRecord?.completed??[]),t.id];
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
 p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
 const world=()=>p.evaluate(()=>window.__auroraDebug.getCastleMagicStatus());
 const ready=async()=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getCastleMagicStatus()?.geometry?.entries.length>0;},t.room,{timeout:90000});await waitMovementReady(p);};
 const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};
 const use=async spell=>{await p.locator("#quickSpellToggle").tap();await p.locator('[data-quick-spell="'+spell+'"]').tap();await p.locator("#magic").tap();};
 async function walk(){
  const r=await p.locator("#touch").boundingBox();assert(r&&r.width);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const first=await read();assert.equal(first.actor===t.id,false,"Fixture should start outside interaction radius");assert(Math.hypot(first.x-t.x,first.z-t.z)>t.radius);
  let prior=first;await send("touchStart",[{x:cx,y:cy,id:1}]);try{
   const begin=Date.now();while(Date.now()-begin<90000){const q=await read(),dx=t.x-q.x,dz=t.z-q.z,dist=Math.hypot(dx,dz);if(dist<.24)return {start:first,end:q};
    const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.88,Math.max(.25,dist*.95+.15));await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
    await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:40});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.28*Math.max(1,next.frame-prior.frame)+.08&&Math.abs(next.y)<.1);prior=next;
   }throw Error("Route failed "+t.id+" "+JSON.stringify(await read()));
  }finally{await send("touchEnd",[]);}
 }
 try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},fixture);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert.deepEqual((await world()).record,initialRecord);const movement=await walk();await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,t.id,{timeout:15000});
 await p.locator("#touchInteract").tap();await p.waitForFunction(name=>document.querySelector("#dialogText")?.textContent.includes(name),t.name,{timeout:15000});assert.match(await p.locator("#dialogText").innerText(),new RegExp(t.name));await close();
 const before=await saved();
 await use("lumen");await p.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("não corresponde"),null,{timeout:15000});assert.deepEqual((await world()).record,initialRecord);await close();
 await p.setViewportSize({width:1920,height:1080});await waitMovementReady(p);
 const cam=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus());if(cam.mode!=="near"){if(await p.locator("#technicalHud").getAttribute("open")===null)await p.locator("#technicalHudToggle").tap();await p.locator("#cameraNearMode").tap();}
 await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="near"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:15000});
 if(process.env.AURORA_REFINED_PHASES==="1"&&t.spell==="motus"){const span=await p.locator("#renderCanvas").boundingBox(),cx=span.x+span.width*.52,cy=span.y+span.height*.42;await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+205,cy-55,{steps:8});await p.mouse.up();await p.waitForTimeout(350);}
 await premiumCapture(p,t.id+"-before");
 const phaseCapture=process.env.AURORA_REFINED_PHASES==="1"&&t.spell==="motus"?captureRefinedPhase(p,"motus-impacto-real",{kind:"cast",spell:"motus",phase:"response",out}):null;
 await use(t.spell);if(phaseCapture)await phaseCapture;
 await p.waitForFunction(id=>window.__auroraDebug.getCastleMagicStatus().record?.completed.includes(id),t.id,{timeout:15000});
 if(["refectio_minor","aeris_levitas","flamma_minor","sphaera","custodia_minor"].includes(t.spell))await p.waitForFunction(({id,spell})=>{const d=window.__auroraDebug,e=d.getCastleMagicStatus().geometry.entries.find(o=>o.id===id),fx=d.getCastPresentation();return fx?.variant===spell&&fx.active&&e&&(spell==="aeris_levitas"?e.level>.11:spell==="flamma_minor"?e.indicatorLevel>.20&&e.indicatorLevel<.90:spell==="sphaera"?e.shapeX>.65&&e.shapeX<.96:spell==="custodia_minor"?e.shieldVisible&&e.pulseZ<.08:e.fragmentGap>.06&&e.fragmentGap<.35);},{id:t.id,spell:t.spell},{timeout:20000});
 await premiumCapture(p,t.id+"-response");
 await p.waitForFunction(id=>window.__auroraDebug.getCastleMagicStatus().geometry.entries.find(e=>e.id===id)?.amount===1,t.id,{timeout:30000});
 const after=await world(),entry=after.geometry.entries.find(e=>e.id===t.id);assert(entry.amount===1);
 if(t.spell==="ventus")assert(entry.rotation>12&&entry.markY>.3);
 if(t.id==="castle-motus-balance")assert(entry.beamTilt===0&&entry.counterweight>.17);else if(t.spell==="motus")assert(entry.offset>.25);
 if(t.spell==="aqua")assert(entry.markY>.14&&entry.level>-.02);
 if(t.spell==="refectio_minor")assert(entry.fragmentGap<.001&&entry.fragmentCount===3);
 if(t.spell==="aeris_levitas")assert(entry.level<.001&&entry.peakHeight>.12&&entry.markY>.21);
 if(t.spell==="flamma_minor")assert(entry.indicatorLevel===1);
 if(t.spell==="sphaera")assert(entry.shapeX===1&&entry.shapeY===1&&entry.shapeZ===1);
 if(t.spell==="custodia_minor")assert(!entry.shieldVisible&&entry.deflected&&entry.pulseZ>.14&&entry.markX>.06);
 const finalStory=await saved();assert.deepEqual(finalStory.narrativeProgress.castleMagic.completed,expectedRecord);assert.deepEqual(finalStory.narrativeProgress.spellPractice,before.narrativeProgress.spellPractice);assert.deepEqual(finalStory.narrativeProgress.research,before.narrativeProgress.research);assert.deepEqual(finalStory.academicAccess,before.academicAccess);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await premiumCapture(p,t.id+"-done");await close();
 // Retry only after prior presentation has safely completed.
 await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});
 await p.setViewportSize({width:390,height:844});await use(t.spell);assert.match(await p.locator("#dialogText").innerText(),/já registrada/);assert.deepEqual((await world()).record,after.record);await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await world()).record,after.record);assert.equal((await world()).geometry.entries.find(e=>e.id===t.id).amount,1);
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="history"]').tap();assert((await revealGrimoireText(p,t.label)).includes(t.label));await p.locator("#bookClose").tap();await waitMovementReady(p);
 await p.locator("#miniMapPanel").tap();if(await p.locator("#castleMasterOverview").getAttribute("open")===null)await p.locator("[data-atlas-page=castleMasterOverview]").tap();assert((await p.locator("#l8VerticalAtlas .l8-atlas-discoveries").innerText()).includes(t.label));await p.locator("#closeCastleMap").tap();await waitMovementReady(p);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);
 const exported=JSON.parse(await readFile(await download.path()));await writeFile(out+"/"+t.id+"-export.json",JSON.stringify(exported));assert.deepEqual(exported.records[1].narrativeProgress.castleMagic.completed,expectedRecord);await p.locator("#journey form button").tap();
 metrics.push({target:t.id,room:t.room,movement,entry,telemetry:tele});console.log("CASTLE_MAGIC_REAL_TOUCH_TARGET_PASS",t.id,JSON.stringify({entry,draws:tele.drawCalls,mem:tele.estimatedSceneResourceMiB,lights:tele.activeLights}));
 }finally{await ctx.close();}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 assert(metrics.length>0);console.log("CASTLE_MAGIC_REAL_TOUCH_TARGETS_WRONG_SPELL_RESTORE_EXPORT_BUDGET_PASS",metrics.length);
}finally{await writeFile(out+"/report.json",JSON.stringify({metrics,errors,external},null,2));await b.close();}
