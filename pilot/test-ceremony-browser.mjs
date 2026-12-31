// Actual WASD through the pre-enrollment chamber; no debug teleports.
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {CEREMONY_ID} from "./src/ceremony-state.js";
import {ceremonyPlan} from "./src/ceremony-room.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=resolve(process.env.AURORA_CEREMONY_ARTIFACTS||"../artifacts/ceremony");
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:900,height:620},acceptDownloads:true}),page=await context.newPage();
const errors=[],external=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const story={version:1,questStep:5,registration:0,selectedHouse:null,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]};
const position=page=>page.evaluate(()=>{const d=window.__auroraDebug;return{x:d.player.position.x,z:d.player.position.z,room:d.room};});
async function ready(room){await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3;},room,{timeout:90000,polling:100});await waitMovementReady(page);}
async function actor(id){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});await page.keyboard.press("e");}
const status=()=>page.evaluate(()=>window.__auroraDebug.getCeremonyStatus());
async function artCapture(name){
 if(process.env.AURORA_CEREMONY_ART_DPR!=="1")return;
 const before=await page.evaluate(()=>{const d=window.__auroraDebug,e=d.scene.getEngine(),old=e.getHardwareScalingLevel();e.setHardwareScalingLevel(1/.9);return {old,frame:d.frameCount};});
 await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame+1,before.frame,{timeout:45000,polling:100});
 await page.screenshot({path:resolve(out,name+"-dpr09.png")});
 await page.evaluate(old=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(old),before.old);
}
async function walkTo(page,target,limit=90000){
  await waitMovementReady(page);
  let keys=new Set(),frames=0,dist=Infinity,stalled=0;const began=Date.now();
  try{
    while(Date.now()-began<limit){
      const q=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
      const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
      if(d<=.48){assert(frames>0||d<=.48);return {x:q.x,z:q.z,frames};}
      if(d>=dist-.018){if(++stalled>65)throw Error("WASD stalled "+JSON.stringify({target,q,d}));}else stalled=0;dist=d;
      const fwd=dx*q.fx+dz*q.fz,right=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(fwd),Math.abs(right));
      const next=new Set();
      if(Math.abs(fwd)>=m*.44)next.add(fwd>0?"w":"s");
      if(Math.abs(right)>=m*.44)next.add(right>0?"d":"a");
      for(const key of keys)if(!next.has(key))await page.keyboard.up(key);
      for(const key of next)if(!keys.has(key))await page.keyboard.down(key);
      keys=next;
      await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:50});frames++;
    }
    throw Error("Actual WASD route timed out "+JSON.stringify({target,position:await position(page)}));
  }finally{for(const key of keys)await page.keyboard.up(key);}
}

try{
 await page.addInitScript(({story})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:-9.35}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));},{story});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready("court");assert((await status()).allowed);assert(!await page.locator("#houseChoices").isVisible());
 await actor("portal");await ready(CEREMONY_ID);assert(Math.hypot((await position(page)).x,(await position(page)).z-ceremonyPlan.entry.z)<.1);
 await page.screenshot({path:resolve(out,"entry.png")});await artCapture("entry");
 const moved=await walkTo(page,{x:0,z:-.25});await actor("ceremony-basin");
 await page.locator('[data-ceremony-answer="explore"]').click();await page.waitForFunction(()=>window.__auroraDebug.getCeremonyStatus().visual.litRings===1);
 assert.deepEqual((await status()).progress.answers,["explore"]);await page.locator("#dialogClose").click();await waitMovementReady(page);
 await page.locator("#journeyButton").click();const download=page.waitForEvent("download");await page.locator("#exportSave").click();const file=await download;await file.saveAs(resolve(out,"partida.json"));const save=JSON.parse(await readFile(resolve(out,"partida.json"),"utf8"));assert.equal(save.records[0].room,CEREMONY_ID);assert.deepEqual(save.records[1].ceremonyProgress.answers,["explore"]);
 await page.locator("#journey").evaluate(el=>el.close());await page.reload({waitUntil:"domcontentloaded"});await ready(CEREMONY_ID);const restored=await position(page);assert(Math.hypot(restored.x-save.records[0].x,restored.z-save.records[0].z)<.1);assert.equal((await status()).visual.litRings,1);
 await page.screenshot({path:resolve(out,"basin-one-ring.png")});await artCapture("basin-one-ring");await actor("ceremony-basin");await page.locator('[data-ceremony-answer="experiment"]').click();await page.locator('[data-ceremony-answer="knowledge"]').click();
 await page.locator('[data-house="Aurora"][data-recommended="true"]').waitFor({state:"visible"});assert.match(await page.locator("#dialogText").innerText(),/Casa Aurora/);for(const h of ["Aurora","Brumafria","Raizalta"])assert(await page.locator('[data-house="'+h+'"]').isEnabled());
 assert.equal((await status()).visual.litRings,3);assert(await page.locator("#houseChoices").isVisible());
 const budget=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(budget.activeLights<=3&&budget.estimatedSceneResourceMiB<=105&&(budget.drawCalls==null||budget.drawCalls<=150));
 await page.screenshot({path:resolve(out,"three-rings-and-explicit-choice.png")});await artCapture("three-rings-and-explicit-choice");
 await page.locator('[data-house="Raizalta"]').click();await page.waitForFunction(()=>window.__auroraDebug.room==="ceremony-selection"&&window.__auroraDebug.getQuestStep()===6&&window.__auroraDebug.dialogOpen,undefined,{timeout:30000});
 const final=await page.evaluate(()=>({story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),pos:JSON.parse(localStorage.getItem("aurora-pilot-v1")),sector:window.__auroraDebug.getSectorStatus()}));
 assert.equal(final.story.selectedHouse,"Raizalta");assert.deepEqual(final.story.ceremonyProgress.answers,["explore","experiment","knowledge"]);assert.equal(final.pos.room,"court");assert.equal(final.story.postCeremonyArrivalPending,true);assert(!(await status()).allowed);
 await page.locator("#dialogClose").click();await page.locator("#aurora-after-courtyard").waitFor({state:"visible",timeout:20000});
    for(let step=0;step<8;step++){
      const skip=page.locator('#aurora-after-courtyard button',{hasText:"Concluir sem comprar"});
      if(await skip.count()){await skip.click();break;}
      await page.locator("#aurora-after-courtyard button").first().click();
    }

    await ready("hall");
    const arrived=await page.evaluate(()=>({story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),position:JSON.parse(localStorage.getItem("aurora-pilot-v1")),sector:window.__auroraDebug.getSectorStatus()}));
    assert.equal(arrived.position.room,"hall");assert.equal(arrived.story.registration,0);assert.equal(arrived.story.postCeremonyArrivalPending,undefined);assert.equal(arrived.sector.lastCeremonyDisposal.remainingChildren,0);
    await page.reload({waitUntil:"domcontentloaded"});await ready("hall");

 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const report={moved,restored,final,budget,errors,external};await writeFile(resolve(out,"manifest.json"),JSON.stringify(report,null,2));console.log("CEREMONY_REAL_MOVEMENT_SAVE_CHOICE_AND_RETURN_PASS",JSON.stringify(report));
}finally{await context.close();await browser.close();}
