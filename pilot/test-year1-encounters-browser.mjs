import {revealGrimoireText} from "./test-paged-ui-helpers.mjs";
// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {encountersFixture} from "./year1-encounters-fixture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";

import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_ENCOUNTERS_ARTIFACTS||"year1-encounters-evidence";
await mkdir(out,{recursive:true});const f=encountersFixture();
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="academic-floor-4")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function walk(x,z,tolerance=.26,ground=true){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
 let prior=await read(),start=prior,best=Infinity,stalled=0;
 const begun=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begun<150000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({start,end:q,target:[x,z]});return;}
  if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>100)throw Error("stall "+JSON.stringify({q,x,z}));
  const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
  await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
  const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);if(ground)assert(Math.abs(next.y)<.1);prior=next;
 }throw Error("time route "+JSON.stringify({x,z,position:await read()}));}
 finally{await send("touchEnd",[]);}
}
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};

const shot=async id=>{await p.setViewportSize({width:1920,height:1080});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,id);await p.setViewportSize({width:390,height:844});};
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const people=()=>p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active);
 async function approach(personId){for(let k=0;k<8;k++){let candidate=await p.evaluate(({id,k})=>{const d=window.__auroraDebug,a=d.getPopulationStatus().active.find(p=>p.id===id&&!p.seated),p=d.player.position;if(!a)return null;const pts=Array.from({length:16},(_,i)=>{const t=i*Math.PI/8;return {x:a.x+Math.cos(t)*1.04,z:a.z+Math.sin(t)*1.04,i};}).filter(q=>!d.getAcademicProbe(q.x,q.z).blocked&&Math.hypot(q.x-a.x,q.z-a.z)<1.55&&!d.getPopulationStatus().active.some(b=>b.id!==id&&Math.hypot(q.x-b.x,q.z-b.z)<.75));pts.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));return pts.length?{target:pts[k%pts.length],a}:null;},{id:personId,k});if(!candidate)throw Error("person unavailable "+personId);if((await read()).actor==="school-citizen-"+personId)return;await walk(candidate.target.x,candidate.target.z,.16);try{await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()==="school-citizen-"+id,personId,{timeout:1800});return;}catch{}}
 throw Error("could not approach "+personId+" "+JSON.stringify(await read()));}
 const act=async id=>{const personId=id.replace("school-citizen-","");for(let i=0;i<8;i++){if(await p.locator("#dialogClose").isVisible())await close();else if(await p.evaluate(()=>!!document.querySelector("dialog[open]")))await p.keyboard.press("Escape");await waitMovementReady(p);await approach(personId);await p.locator("#renderCanvas").focus();if((await read()).actor!==id)continue;await p.keyboard.press("e");await p.waitForTimeout(120);const d=await p.evaluate(()=>({engaged:window.__auroraDebug.getPopulationStatus().engaged,open:window.__auroraDebug.dialogOpen,text:document.querySelector("#dialogText")?.textContent,actor:window.__auroraDebug.getNearbyActor(),yearOptions:document.querySelectorAll("[data-year-encounter]").length,socialOptions:document.querySelectorAll("[data-social-answer]").length}));console.log("ACTUAL_INTERACT",id,JSON.stringify(d));if(d.engaged===personId&&d.open)return;}throw Error("could not engage "+id);};
 const peer=(await people()).find(a=>a.kind==="student"&&a.year===1&&a.roomId==="sala_de_magia_i");assert(peer,JSON.stringify(await people()));await approach(peer.id);await act("school-citizen-"+peer.id);await p.locator('[data-social-answer="listen"]').tap();assert((await save()).narrativeProgress.contacts.memories[peer.id].length===1);await close();
 await approach(peer.id);await act("school-citizen-"+peer.id);await p.locator('[data-year-encounter="thanks"]').tap();assert.equal((await save()).narrativeProgress.yearEncounters[0].personId,peer.id);steps.push("peer");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).narrativeProgress.yearEncounters.length,1);
 const teacher=(await people()).find(a=>a.kind==="teacher"&&a.name==="Celestine Arvand");assert(teacher,JSON.stringify(await people()));await approach(teacher.id);await act("school-citizen-"+teacher.id);console.log('TEACHER_DIALOG',JSON.stringify({text:await p.locator('#dialogText').innerText(),actor:await read(),record:(await save()).narrativeProgress.yearEncounters,contacts:(await save()).narrativeProgress.contacts,encounterButtons:await p.locator('[data-year-encounter]').count(),lessonStart:await p.locator('#scheduledLessonStart').count()}));await p.locator('[data-year-encounter="practice"]').tap();assert.equal((await save()).narrativeProgress.yearEncounters[1].personId,teacher.id);steps.push("teacher");await close();
 await p.locator('#compass').tap();await p.locator('[data-grim-tab="history"]').tap();assert((await revealGrimoireText(p,'Os encontros do ano')).includes('Os encontros do ano'));await shot('year1-encounters-note');await p.locator('#bookClose').tap();
 const final=await save();assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);assert.deepEqual(final.lessonProgress,f.story.lessonProgress);assert.equal(final.temporusBonded??false,f.story.temporusBonded??false);
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.yearEncounters,final.narrativeProgress.yearEncounters);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("YEAR1_ENCOUNTERS_ACTUAL_PEER_MEMORY_TEACHER_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,steps,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
