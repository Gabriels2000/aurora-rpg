// Authorized prior Chapter 4 checkpoint. Cooperative plate objectives are
// completed via actual player movement, dialogue controls and portable save.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {clubCoopFixture} from "./club-coop-fixture.mjs";
import {COOP_MISSION} from "./src/lote8-year1-mission-coop.js";
import {CLUB_COOP_ACTORS,CLUB_COOP_TARGET} from "./src/club-coop-layout.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CLUB_COOP_ARTIFACTS||"club-coop-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=clubCoopFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="hall"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getClubCoopStatus().world;},null,{timeout:90000});await waitMovementReady(p);};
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

const [plateA,plateB,ref]=CLUB_COOP_ACTORS;
const status=()=>p.evaluate(()=>window.__auroraDebug.getClubCoopStatus());
async function approachPeer(id=null){
 for(let i=0;i<14;i++){
  const q=await read(),g=(await status()).peers.find(g=>!id||g.personId===id);
  if(!g)throw Error("No live club peer in the legitimate scheduled slot");
  if(q.actor===g.id)return g;
  const d=Math.hypot(g.x-q.x,g.z-q.z);
  if(d<1.43){await p.waitForTimeout(350);continue;}
  const x=g.x+(q.x-g.x)/d*1.35,z=g.z+(q.z-g.z)/d*1.35;
  await walk(x,z,.13);
 }
 throw Error("Could not approach real club peer "+JSON.stringify(await read()));
}
const settle=()=>p.waitForFunction(()=>!window.__auroraDebug.getClubCoopStatus().world.busy,null,{timeout:12000});
async function rotate(){const prior=(await status()).world.rotation;await p.locator("#clubCoopRotate").tap();await settle();const next=(await status()).world.rotation;assert(next.some((v,i)=>Math.abs(v-prior[i])>.5));}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert(!(await saved()).narrativeProgress.clubCoop);
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch04"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();await p.locator('[data-campaign-focus="'+COOP_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 assert.equal((await saved()).campaignProgress.focus,COOP_MISSION);
 const peer=await approachPeer();
 assert.equal(peer.year,1);assert.equal(peer.routeId,"l7-gallery-east-club");
 const roster=await p.evaluate(()=>window.__auroraDebug.getPopulationStatus());assert.equal(roster.active.filter(a=>a.id===peer.personId).length,1);assert.equal(roster.active.find(a=>a.id===peer.personId).heldProp,"book");
 await act(peer.id);assert(await p.locator("#clubCoopAccept").isVisible());await close();assert(!(await saved()).narrativeProgress.clubCoop);
 await approachPeer(peer.personId);await act(peer.id);await p.locator("#clubCoopAccept").tap();assert.equal((await saved()).narrativeProgress.clubCoop.partner,peer.personId);steps.push("accepted");await shot("01-colega-referencia");await close();
 // Walk around the actual citizen's body rather than across it.
 await walk(37.6,-52.0,.16);await walk(plateA.x,-52.0,.16);await walk(plateA.x,plateA.z,.16);
 await act(plateA.id);assert(await p.locator("#clubCoopRotate").isVisible());await p.locator("#clubCoopRotate").tap();await settle();await p.locator("#clubCoopCheck").tap();await settle();assert.equal((await saved()).narrativeProgress.clubCoop.stage,"accepted");
 for(let i=0;i<3;i++)await rotate();
 assert.equal((await status()).world.angles[0],CLUB_COOP_TARGET[0]);await close();await shot("02-placa-ael-alinhada");await act(plateA.id);await p.locator("#clubCoopCheck").tap();assert.equal((await saved()).narrativeProgress.clubCoop.stage,"a-verified");steps.push("a-verified");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).narrativeProgress.clubCoop.stage,"a-verified");assert.equal((await status()).world.angles[0],CLUB_COOP_TARGET[0]);assert((await status()).peers.some(x=>x.personId===peer.personId));
 // A real period change makes the active partner go to class/transit, so
 // no co-op progress can be obtained without their physical presence.
 await p.locator("#todayToggle").tap();await p.locator("#academicNextPeriod").tap();await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionBlockIndex===1,null,{timeout:20000});await p.locator("#todayClose").tap();await waitMovementReady(p);
 await p.waitForFunction(()=>window.__auroraDebug.getClubCoopStatus().peers.length===0,null,{timeout:20000});await walk(plateB.x,plateB.z,.16);await act(plateB.id);assert.match(await p.locator("#dialogText").innerText(),/não está junto/);assert.equal((await saved()).narrativeProgress.clubCoop.stage,"a-verified");steps.push("partner-absent");await close();
 await p.locator("#todayToggle").tap();for(const block of [2,3]){await p.locator("#academicNextPeriod").tap();await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionBlockIndex===n,block,{timeout:20000});}await p.locator("#todayClose").tap();await waitMovementReady(p);
 await p.waitForFunction(id=>window.__auroraDebug.getClubCoopStatus().peers.some(x=>x.personId===id),peer.personId,{timeout:20000});steps.push("partner-returned");
 await act(plateB.id);
 for(let i=0;i<3;i++)await rotate();assert.equal((await status()).world.angles[1],CLUB_COOP_TARGET[1]);await close();await shot("03-placa-lun-alinhada");await act(plateB.id);await p.locator("#clubCoopCheck").tap();assert.equal((await saved()).narrativeProgress.clubCoop.stage,"b-verified");steps.push("b-verified");await close();
 await walk(ref.x,ref.z,.14);await act(ref.id);await p.locator("#clubCoopVerify").tap();const final=await saved();assert.equal(final.narrativeProgress.clubCoop.stage,"completed");steps.push("completed");await shot("04-cooperacao-registrada");await close();
 await act(ref.id);assert.match(await p.locator("#dialogText").innerText(),/já foi registrada/);await close();
 await walk(ref.x,-52.0,.16);await walk(37.6,-52,.16);await approachPeer(peer.personId);await act(peer.id);assert.match(await p.locator("#dialogText").innerText(),/Lembro do nosso trabalho conjunto/);steps.push("memory");await shot("05-colega-lembra");await close();
 assert.deepEqual((await saved()).narrativeProgress.clubCoop,final.narrativeProgress.clubCoop);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [dl]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await dl.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.clubCoop,final.narrativeProgress.clubCoop);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CLUB_COOP_REAL_TOUCH_EXISTING_PEER_ROTATING_PLATES_RELOAD_MEMORY_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,peer:peer.personId,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
