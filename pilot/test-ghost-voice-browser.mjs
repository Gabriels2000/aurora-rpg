// Authorized prior Chapter 2 checkpoint. All five witness objectives are
// completed via actual player movement, dialogue controls and portable save.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {ghostVoiceFixture} from "./ghost-voice-fixture.mjs";
import {VOICE_GHOST,VOICE_SOURCE,VOICE_MISSION} from "./src/lote8-year1-mission-ghost-voice.js";
import {blocked} from "./src/reception.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_GHOST_VOICE_ARTIFACTS||"ghost-voice-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const f=ghostVoiceFixture(),b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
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

// Physical navigation in the actual west wing; target a 0.5m grid with
// clearance on all segments. These are input instructions, never teleport.
function path(start,target){
 const step=.5,round=x=>Math.round(x/step),key=(x,z)=>x+","+z, a=[round(start.x),round(start.z)],b=[round(target.x),round(target.z)];
 const q=[a],prev=new Map([[key(...a),null]]);let goal;
 for(let i=0;i<q.length&&i<10000;i++){const [x,z]=q[i];if(Math.hypot(x-b[0],z-b[1])<=1){goal=[x,z];break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=key(nx,nz);if(prev.has(k)||blocked(nx*step,nz*step)||blocked((x+nx)*step/2,(z+nz)*step/2))continue;prev.set(k,[x,z]);q.push([nx,nz]);}
 }
 assert(goal,"no legal route");const pts=[];for(let at=goal;at;at=prev.get(key(...at)))pts.push({x:at[0]*step,z:at[1]*step});pts.reverse();
 function clear(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.1);for(let k=0;k<=n;k++){if(blocked(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;}return true;}
 const compact=[];let last=start;for(let i=1;i<pts.length;){let j=i;while(j+1<pts.length&&clear(last,pts[j+1]))j++;compact.push(pts[j]);last=pts[j];i=j+1;}return compact;
}
async function go(target){const q=await read();for(const a of path(q,target))if(Math.hypot(a.x-q.x,a.z-q.z)>.2)await walk(a.x,a.z,.19);}
async function findGhost(){
 for(let i=0;i<18;i++){
  let q=await read();
  const targets=await p.evaluate(()=>window.__auroraDebug.getGhostManifestations()?.active??[]);
  if(!targets.length){await go({x:-17.0,z:-39.5});continue;}
  const g=targets.find(a=>a.id===VOICE_GHOST);assert(g);
  if(q.actor===VOICE_GHOST&&Math.hypot(q.x-g.x,q.z-g.z)<.85)return;
  if(q.actor===VOICE_GHOST){await walk(g.x,g.z,.65);continue;}
  // Aim for a reachable point within range toward the actual manifestation.
  const d=Math.hypot(q.x-g.x,q.z-g.z), t={x:g.x+(q.x-g.x)/d*.6,z:g.z+(q.z-g.z)/d*.6};
  await go(blocked(t.x,t.z)?g:t);
 }
 throw Error("Could not approach guardian "+JSON.stringify(await read()));
}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert(!(await saved()).narrativeProgress.ghostVoice);
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch02"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();
 await p.locator('[data-campaign-focus="'+VOICE_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 assert.equal((await saved()).campaignProgress.focus,VOICE_MISSION);
 for(const [type,len] of [["permission",1],["listen",2],["listen",3]]){
  let got=false;
  for(let retry=0;retry<8;retry++){
   await findGhost();await act(VOICE_GHOST);
   const button=p.locator('[data-ghost-voice="'+type+'"]');
   if(!(await button.isVisible())){await close();continue;}
   if(len===1)await shot("01-guardiao-testemunho");
   await button.tap();
   got=(await saved()).narrativeProgress.ghostVoice?.events.length===len;
   if(len===3&&got)await shot("02-dois-fragmentos");
   await close();if(got)break;
  }
  assert(got,"guardian did not grant stage "+len);steps.push(type+len);
 }
 assert(!(await saved()).narrativeProgress.research.ghostConsulted);
 // Real movement between the traveling guardian and the fixed relief.
 await go({x:-21.7,z:-39.5});await walk(-23,-39.5,.16);await walk(-25.3,-39.5,.16);await walk(-26.8,-39.5,.16);await walk(-26.8,-36.2,.16);await walk(-27.5,-36.2,.14);await act(VOICE_SOURCE);
 assert.equal((await saved()).narrativeProgress.ghostVoice.events.length,4);
 await shot("03-comparacao-relevo");await p.locator('[data-ghost-voice="author"]').tap();
 assert.equal((await saved()).narrativeProgress.ghostVoice.events.length,4);
 await close();await p.reload({waitUntil:"domcontentloaded"});await ready();
 assert.equal((await saved()).narrativeProgress.ghostVoice.events.length,4);
 await act(VOICE_SOURCE);await p.locator('[data-ghost-voice="uncertain"]').tap();const final=await saved();
 assert.equal(final.narrativeProgress.ghostVoice.events.length,5);assert(!final.narrativeProgress.research.ghostConsulted);steps.push("verified");await shot("04-testemunho-aceito");await close();
 await act(VOICE_SOURCE);assert.match(await p.locator("#dialogText").innerText(),/já foi registrado/);await close();
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [dl]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);
 const exported=JSON.parse(await readFile(await dl.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.ghostVoice,final.narrativeProgress.ghostVoice);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);assert.equal(exported.records[2].studentCoins,f.wallet.studentCoins);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("GHOST_VOICE_REAL_TOUCH_WALK_LIVE_WITNESS_SOURCE_RELOAD_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
