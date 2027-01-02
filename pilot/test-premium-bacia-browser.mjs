// Actual Bacia lifecycle on physical sector, all explicit house choices.
// First case uses old court save and actual portal + movement; the others
// start from a validated legal chamber position to avoid repeated long walks.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {CEREMONY_ID,CEREMONY_HOUSES} from "./src/ceremony-state.js";
import {ceremonyPlan} from "./src/ceremony-room.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
const story={version:1,questStep:5,registration:0,selectedHouse:null,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:1,actionBlockIndex:2,arrivalDayClosed:false};
const wallet={version:1,studentCoins:0,cutsceneCompleted:false,inventory:[]};
const peripheral=["#hud","#storyPanel","#miniMapPanel","#todayToggle","#journeyButton","#touch","#actions","#aurora-corner-hud"];
const status=p=>p.evaluate(()=>window.__auroraDebug.getCeremonyStatus());
const shot=premiumCapture;
async function ready(p,room){await p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3},room,{timeout:90000,polling:100});await waitMovementReady(p)}
async function walkTo(p,target){
 let held=new Set(),distance=Infinity,stalled=0,start=Date.now();
 try{
  while(Date.now()-start<90000){
   const q=await p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
   const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);if(d<=.48)return;
   if(d>=distance-.018){if(++stalled>65)throw Error("Actual walk stalled");}else stalled=0;distance=d;
   const forward=dx*q.fx+dz*q.fz,right=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(forward),Math.abs(right)),next=new Set();
   if(Math.abs(forward)>=m*.44)next.add(forward>0?"w":"s");
   if(Math.abs(right)>=m*.44)next.add(right>0?"d":"a");
   for(const k of held)if(!next.has(k))await p.keyboard.up(k);for(const k of next)if(!held.has(k))await p.keyboard.down(k);held=next;
   await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:50});
  }throw Error("Actual walk timeout");
 }finally{for(const k of held)await p.keyboard.up(k)}
}
async function openQuestion(p){
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="ceremony-basin",undefined,{timeout:30000});await p.locator("#touchInteract").tap();
 assert(await p.locator("#storyDialog.ceremony-dialog").isVisible());
 assert(await p.evaluate(()=>document.body.classList.contains("ceremony-active")));
 for(const sel of peripheral)assert.equal(await p.locator(sel).isVisible(),false,sel);
}
async function answer(p,id,n){
 const button=p.locator('[data-ceremony-answer="'+id+'"]');const box=await button.boundingBox();assert(box&&box.height>=44);
 await button.tap();await p.waitForFunction(n=>window.__auroraDebug.getCeremonyStatus().progress.answers.length===n,n);
 assert.equal(await status(p).then(s=>s.visual.litRings),n);
 assert(await p.evaluate(()=>document.body.classList.contains("ceremony-active")));
}
try{
 for(const [i,house] of CEREMONY_HOUSES.entries()){
  const viewport=i===1?{width:844,height:390}:{width:390,height:844};
  const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:process.env.AURORA_NATIVE_SHOTS==="1"?2:1,acceptDownloads:true});
  const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
  try{
   const pos=i===0?{version:1,room:"court",x:0,z:-9.35}:{version:1,room:CEREMONY_ID,x:0,z:-.25};
   // Older quest-5 save lacks ceremonyProgress. Its absence is accepted and
   // normalized, not forged. Both legal positions checked by portable validator.
   const records=[pos,story,wallet,{version:1,hp:100,maxHp:100},null];
   validatePortableJourney({format:"Aurora.1",records});
   await p.addInitScript(records=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(let i=0;i<4;i++)localStorage.setItem(["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1","aurora-rpg-vitals-v1"][i],JSON.stringify(records[i]));},records);
   await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,pos.room);
   assert(!(await p.locator("#houseChoices").isVisible()));
   assert.equal((await status(p)).progress.answers.length,0);
   if(i===0){await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="portal");await p.locator("#touchInteract").tap();await ready(p,CEREMONY_ID);await walkTo(p,{x:0,z:-.25});}
   assert(await p.locator("#miniMapPanel").isVisible());assert(await p.locator("#journeyButton").isVisible());assert.equal(await p.locator("#storyProgressCount").innerText(),"0/3");
   await shot(p,"bacia-normal-"+house.id);
   await openQuestion(p);await shot(p,"bacia-question-"+house.id);
   // Deliberately answer Aurora's reflection values for every case; final house
   // must be the player's explicit choice, never a score inferred from answers.
   await answer(p,"explore",1);assert(!(await p.locator("#houseChoices").isVisible()));
   if(i===0){
    await p.locator("#dialogClose").tap();assert.equal(await p.evaluate(()=>document.body.classList.contains("ceremony-active")),false);
    assert(await p.locator("#journeyButton").isVisible());await p.locator("#journeyButton").tap();assert.match(await p.locator("#saveValidity").innerText(),/Cópia local validada/);
    const download=p.waitForEvent("download");await p.locator("#exportSave").tap();const file=await download;assert(await file.path());
    await p.locator("#journey form button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready(p,CEREMONY_ID);
    assert.deepEqual((await status(p)).progress.answers,["explore"]);assert.equal(await p.locator("#storyProgressCount").innerText(),"1/3");
    await openQuestion(p);assert(await p.locator('[data-ceremony-answer="experiment"]').isVisible());
   }
   await answer(p,"experiment",2);await answer(p,"knowledge",3);
   assert(await p.locator("#houseChoices").isVisible());assert.equal(await p.locator("#houseChoices button").count(),3);
   await shot(p,"bacia-choice-"+house.id);
   await p.locator('[data-house="'+house.id+'"]').tap();
   await p.waitForFunction(()=>window.__auroraDebug.room==="ceremony-selection"&&window.__auroraDebug.getQuestStep()===6&&window.__auroraDebug.dialogOpen,undefined,{timeout:30000});
   assert(await p.evaluate(()=>document.body.classList.contains("ceremony-feedback")));
   for(const sel of peripheral)assert.equal(await p.locator(sel).isVisible(),false,sel);
   const final=await p.evaluate(()=>({story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),position:JSON.parse(localStorage.getItem("aurora-pilot-v1")),sector:window.__auroraDebug.getSectorStatus()}));
   assert.equal(final.story.selectedHouse,house.id);assert.deepEqual(final.story.ceremonyProgress.answers,["explore","experiment","knowledge"]);assert.equal(final.position.room,"court");assert.equal(final.story.postCeremonyArrivalPending,true);
   await shot(p,"bacia-feedback-"+house.id);await p.locator("#dialogClose").tap();assert.equal(await p.evaluate(()=>document.body.classList.contains("ceremony-feedback")),false);
   await p.locator("#aurora-after-courtyard").waitFor({state:"visible",timeout:20000});
    for(let step=0;step<8;step++){
      const skip=p.locator('#aurora-after-courtyard button',{hasText:"Concluir sem comprar"});
      if(await skip.count()){await skip.click();break;}
      await p.locator("#aurora-after-courtyard button").first().click();
    }

    await ready(p,"hall");
    const arrived=await p.evaluate(()=>({story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),position:JSON.parse(localStorage.getItem("aurora-pilot-v1")),sector:window.__auroraDebug.getSectorStatus()}));
    assert.equal(arrived.position.room,"hall");assert.equal(arrived.story.registration,0);assert.equal(arrived.story.postCeremonyArrivalPending,undefined);assert.equal(arrived.sector.lastCeremonyDisposal.remainingChildren,0);
    await p.reload({waitUntil:"domcontentloaded"});await ready(p,"hall");

   console.log("PREMIUM_REAL_BACIA_HOUSE_PASS",house.id,i===0?"legacy portal + interruption/reload/backup":"legal chamber save");
  }finally{await context.close()}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close()}
