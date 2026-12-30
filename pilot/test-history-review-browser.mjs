// Physical evidence classification and correction. Only the initial checkpoint uses a fixture.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {historyReviewFixture} from "./history-review-fixture.mjs";
import {HISTORY_REVIEW_MISSION,REVIEW_SECTOR,historyReviewLayout} from "./src/lote8-year1-mission-history-review.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_HISTORY_REVIEW_ARTIFACTS||"history-review-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=historyReviewFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-library-mezzanine"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getHistoryReviewStatus();},null,{timeout:90000});await waitMovementReady(p);};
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



const plan=academicPlan(REVIEW_SECTOR,f.state),layout=historyReviewLayout(plan,(x,z)=>academicBlocked(REVIEW_SECTOR,x,z,plan)),[architect,hypothesis,sol]=layout.cardActors,[observed,written,maybe]=layout.slotActors,confirm=layout.confirm;
const state=async()=> (await saved()).narrativeProgress.historyReview;
const status=()=>p.evaluate(()=>window.__auroraDebug.getHistoryReviewStatus());
async function approach(actor){await walk(actor.x,actor.z,.13);await act(actor.id);}
async function pick(actor,id){await approach(actor);await p.locator("#historyReviewTake").tap();assert.equal((await state()).held,id);await close();}
async function place(actor,id){await approach(actor);await p.locator("#historyReviewPlace").tap();assert.equal((await state()).placed[layout.slotActors.indexOf(actor)],id);await close();}
async function retrieve(actor,id){await approach(actor);await p.locator("#historyReviewRetrieve").tap();assert.equal((await state()).held,id);await close();}
async function around(){await walk(8.1,maybe.z,.15);await walk(8.1,confirm.z,.15);await approach(confirm);}
async function back(){await walk(8.1,confirm.z,.15);await walk(8.1,maybe.z,.15);}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await state()));
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch06"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();await p.locator('[data-campaign-focus="'+HISTORY_REVIEW_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 await approach(architect);await shot("01-ficha-fonte");await p.locator("#historyReviewTake").tap();assert.equal((await state()).held,"architect");await close();
 await walk(0,architect.z,.13);const carried=(await status()).cards.find(c=>c.id==="architect"),q=await read();assert(carried.visible&&Math.hypot(carried.position[0]-q.x,carried.position[2]-q.z)<1.3);steps.push("carried");
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await state()).held,"architect");await p.waitForFunction(()=>window.__auroraDebug.getHistoryReviewStatus().cards.find(c=>c.id==="architect").visible);await shot("02-ficha-na-mao");steps.push("held-restored");
 await place(maybe,"architect");await pick(hypothesis,"hypothesis");await place(written,"hypothesis");await pick(sol,"sol");await place(observed,"sol");
 await around();await p.locator("#historyReviewVerify").tap();assert.match(await p.locator("#dialogText").innerText(),/misturam/);assert(!(await state()).verified);steps.push("wrong-sorting-rejected");await shot("03-classificacao-incorreta");await close();await back();
 await retrieve(written,"hypothesis");await approach(hypothesis);await p.locator("#historyReviewReturn").tap();assert(!(await state()).held);await close();
 await retrieve(maybe,"architect");await place(written,"architect");await pick(hypothesis,"hypothesis");await place(maybe,"hypothesis");assert.deepEqual((await state()).placed,["sol","architect","hypothesis"]);steps.push("corrected");await shot("04-encaixes-corrigidos");
 await around();await p.locator("#historyReviewVerify").tap();const final=await saved();assert(final.narrativeProgress.historyReview.verified);steps.push("verified");await shot("05-metodo-aplicado");await close();
 await act(confirm.id);assert.match(await p.locator("#dialogText").innerText(),/já está/);await close();
 assert.deepEqual(await state(),final.narrativeProgress.historyReview);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [dl]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await dl.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.historyReview,final.narrativeProgress.historyReview);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("HISTORY_REVIEW_REAL_TOUCH_HAND_CARDS_RELOAD_WRONG_SORT_CORRECT_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
