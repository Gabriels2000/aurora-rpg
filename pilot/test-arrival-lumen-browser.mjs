// Actual new-learner gameplay from a validated checkpoint just before
// Elowen's lesson. Only the preceding arrival steps are fixture data.
// Demonstration, wrong/correct trace, lanterns and reload use real inputs.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {ARRIVAL_LUMEN_GESTURE} from "./src/arrival-lumen.js";
import {drawGesture} from "./lesson-test-actions.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {captureRefinedPhase} from "./capture-refined-phase.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_ARRIVAL_LUMEN_EVIDENCE||"arrival-lumen-evidence";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],samples=[],moves=[];p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const story={version:1,questStep:3,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[],actionDay:1,actionBlockIndex:5,arrivalDayClosed:false};
assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:"court",x:0,z:.15},story,null,null,null]}));
await p.addInitScript(story=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:.15}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));},story);
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="court"&&d.frameCount>5&&a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(p);};
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const status=()=>p.evaluate(()=>{const d=window.__auroraDebug,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:d.player.position.x,z:d.player.position.z,y:d.player.position.y,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lantern:d.getNearbyLantern(),step:d.getQuestStep(),teacher:d.getArrivalLumenTeaching(),telemetry:d.telemetry()};});
const coords=()=>p.evaluate(()=>{const d=window.__auroraDebug,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount};});
const dialog=p.locator("#arrivalLumenDialog");
const teacher=async()=>{await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="elowen",null,{timeout:10000});await p.locator("#touchInteract").tap();await dialog.waitFor({state:"visible",timeout:10000});};
const readDemo=async()=>{await p.waitForFunction(()=>window.__auroraDebug.getArrivalLumenTeaching().observed===true,null,{timeout:15000});assert((await status()).teacher.level>=.98);assert(!(await save()).spellUnlocked);assert.deepEqual((await save()).litLanterns,[]);};
async function shot(name,native=false){
 const s=await status();samples.push({name,...s});assert(s.telemetry.drawCalls==null||s.telemetry.drawCalls<=150);assert(s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105);
 if(native){process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,name);}else await p.screenshot({path:out+"/"+name+".png"});
}
async function walk(x,z,tolerance=.19){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let prior=await coords(),best=Infinity,stalled=0;
 const begin=Date.now(),start={x:prior.x,z:prior.z};await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begin<100000){const q=await coords(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tolerance){moves.push({start,end:{x:q.x,z:q.z},target:[x,z]});return;}
  if(d<best-.015){best=d;stalled=0;}else if(++stalled>100)throw Error("walk stalled "+JSON.stringify({x,z,now:[q.x,q.z]}));
  const forward=(dx*q.fx+dz*q.fz)/d,right=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.91,Math.max(.26,d*.95+.18));await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
  await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});const after=await coords();assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.2);prior=after;
 }throw Error("walk timeout");}finally{await send("touchEnd",[]);}
}
async function routeTo(tx,tz,id){
 // Read-only path search using actual game's collision probe, then drive
 // joystick. Goal candidates maintain the canonical cast line/radius.
 const path=await p.evaluate(({tx,tz})=>{
  const d=window.__auroraDebug,q=d.player.position,start={x:q.x,z:q.z},step=.55;
  const blocked=(x,z)=>d.getCollisionProbe(x,z).blocked,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const clear=(a,b,Margin=0)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.10));for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(blocked(x,z)||Margin&&([[Margin,0],[-Margin,0],[0,Margin],[0,-Margin]].some(([dx,dz])=>blocked(x+dx,z+dz))))return false;}return true;};
  const goal=a=>{const n=Math.hypot(a.x-tx,a.z-tz);if(n<1.35||n>1.70)return false;const b={x:tx+(a.x-tx)*.94/n,z:tz+(a.z-tz)*.94/n};return clear(a,b);};
  const open=[{...start,i:0,j:0,parent:null}],seen=new Set(["0,0"]);
  for(let i=0;i<open.length&&i<5500;i++){
   const cur=open[i];if(goal(cur)){const path=[];for(let n=cur;n;n=n.parent)path.unshift({x:n.x,z:n.z});const result=[path[0]];let j=0;while(j<path.length-1){let k=path.length-1;while(k>j+1&&!clear(path[j],path[k],.14))k--;result.push(path[k]);j=k;}return result.slice(1);}
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ii=cur.i+di,jj=cur.j+dj,k=ii+","+jj,v={x:start.x+ii*step,z:start.z+jj*step,i:ii,j:jj,parent:cur};if(seen.has(k)||Math.abs(v.x)>15||Math.abs(v.z)>14||!clear(cur,v,.12))continue;seen.add(k);open.push(v);}
  }return null;
 },{tx,tz});assert(path&&path.length>0,"no legal route to "+id);
 for(const a of path)await walk(a.x,a.z,.16);
 await p.waitForFunction(id=>window.__auroraDebug.getNearbyLantern()===id,id,{timeout:10000});
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).questStep,3);
 await teacher();assert(await dialog.locator('[data-arrival-lumen="practice"]').isDisabled());await dialog.locator('[data-arrival-lumen="cancel"]').tap();await waitMovementReady(p);assert(!(await status()).teacher.active);assert.equal((await save()).questStep,3);
 await teacher();await readDemo();await p.setViewportSize({width:1920,height:1080});await shot("01-teacher-demo-native",true);await p.setViewportSize({width:390,height:844});
 await dialog.locator('[data-arrival-lumen="practice"]').tap();
 const board=dialog.locator(".gesture-board"),submit=dialog.locator('[data-lesson-action="arrival-lumen-trace"]');
 await drawGesture(p,board,[...ARRIVAL_LUMEN_GESTURE.points].reverse());await submit.tap();await dialog.locator(".arrival-lumen-feedback").waitFor({state:"visible"});
 assert.equal((await save()).questStep,3);assert(!(await save()).spellUnlocked);
 await p.setViewportSize({width:844,height:390});await shot("02-gesture-landscape-retry");await p.setViewportSize({width:390,height:844});
 await drawGesture(p,board,ARRIVAL_LUMEN_GESTURE.points);await submit.tap();
 await p.waitForFunction(()=>window.__auroraDebug.getQuestStep()===4,null,{timeout:15000});assert((await save()).spellUnlocked);assert(!(await status()).teacher.active);await p.locator("#dialogClose").tap();await waitMovementReady(p);
 for(const [i,[id,x,z]] of [["lantern1",-6.8,-4.7],["lantern2",6.8,-4.7],["lantern3",3.8,7.4]].entries()){
  await routeTo(x,z,id);
  let phaseCapture=null;if(process.env.AURORA_REFINED_PHASES==="1"){await p.setViewportSize({width:1920,height:1080});await waitMovementReady(p);await p.locator("#renderCanvas").focus();await p.keyboard.press("+");await p.keyboard.press("+");await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});
   const phase=["gather","release","response"][i];phaseCapture=captureRefinedPhase(p,"lumen-"+phase,{kind:"cast",spell:"lumen",phase,out});}
  await p.locator("#touchInteract").tap();
  if(phaseCapture){await phaseCapture;await p.keyboard.press("-");await p.keyboard.press("-");await p.setViewportSize({width:390,height:844});}
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).litLanterns.includes(id),id,{timeout:15000});assert.equal((await save()).litLanterns.length,i+1);
  await shot("0"+(i+3)+"-"+id);await p.locator("#dialogClose").tap();await waitMovementReady(p);
  if(i===0){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).litLanterns.length,1);assert((await save()).spellUnlocked);assert(!await dialog.isVisible());}
 }
 assert.equal((await save()).questStep,5);assert.deepEqual((await save()).litLanterns,["lantern1","lantern2","lantern3"]);
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).questStep,5);assert((await save()).spellUnlocked);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("ARRIVAL_LUMEN_REAL_TEACHER_DEMO_WRONG_AND_RIGHT_TRACE_TOUCH_3_LANTERNS_RELOAD_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
