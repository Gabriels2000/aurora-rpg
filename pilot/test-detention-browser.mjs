// Browser fixture begins with five engine-generated offense receipts (synthetic
// antecedent, not detected gameplay). It proves
// actual movement, manual chores, supervision, disabled casting, reload and
// portable export; it does NOT replace the live forbidden-library catch test.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {DETENTION_SECTOR,DETENTION_TYPES,DETENTION_SUPERVISOR,DETENTION_SUPERVISOR_POINT,assignDetentionRecord,emptyDetention} from "./src/detention.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4215",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-detention-browser";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let detentionProgress=emptyDetention();for(let i=0;i<5;i++)detentionProgress=assignDetentionRecord(detentionProgress,{offenseId:"discipline-fixture:case-"+i,house:"Aurora",day:2}).record;
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,detentionProgress};
const plan=academicPlan(DETENTION_SECTOR,{...story,prepared:true});
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:0,z:5.9}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},{story,sector:DETENTION_SECTOR});
const pose=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),status:d.getDetentionStatus(),save:s.detentionProgress,telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-2"&&d.frameCount>5&&d.getDetentionStatus?.()&&a?.protagonistLoaded&&!a.fatal;},undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){
 await waitMovementReady(p);const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox();assert(r?.width>0);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-start<90000){const q=await pose(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.23)return;
  if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>55)throw Error("route stuck "+JSON.stringify({x,z,q}));
  const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.92,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}
  throw Error("route timeout");
 }finally{await send("touchEnd",[]);await cdp.detach();}
}
const clear=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12));for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(academicBlocked(DETENTION_SECTOR,x,z,plan))return false;
 // Route around the actual stationary caretaker (not through the body).
 if(Math.hypot(x-DETENTION_SUPERVISOR_POINT.x,z-DETENTION_SUPERVISOR_POINT.z)<.85)return false;
 }return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.35,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let i=0;i<queue.length&&queue.length<10000;i++){const q=queue[i];if(Math.hypot(q.x-b.x,q.z-b.z)<1&&clear(q,b)){goal=q;break;}for(const [dx,dz]of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.x>-20.1&&v.x<4.2&&v.z>-2.5&&v.z<7.5&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}
 assert(goal,"No legitimate route "+JSON.stringify({a,b}));const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}
const supervisor={id:"school-citizen-"+DETENTION_SUPERVISOR,x:DETENTION_SUPERVISOR_POINT.x-1.35,z:DETENTION_SUPERVISOR_POINT.z};
async function approach(a){const q=await pose();for(const v of route(q,a))await walk(v.x,v.z);
 if(a.id===supervisor.id&&(await pose()).actor!==a.id){
   // The real NPC preserves the existing lateral clearance behavior. Follow
   // its actual rendered position, not a fixed coordinate or debug teleport.
   for(let n=0;n<3&&(await pose()).actor!==a.id;n++){
    const real=await p.evaluate(id=>window.__auroraDebug.getPopulationStatus()?.active.find(x=>x.id===id),DETENTION_SUPERVISOR);if(!real)break;
    const cur=await pose(),theta=Math.atan2(cur.z-real.z,cur.x-real.x);
    const spots=[0,Math.PI*.25,-Math.PI*.25,Math.PI*.5,-Math.PI*.5].map(a=>({x:real.x+Math.cos(theta+a)*1.72,z:real.z+Math.sin(theta+a)*1.72})).filter(pt=>!academicBlocked(DETENTION_SECTOR,pt.x,pt.z,plan)&&pt.x< -4.95-.34);
    if(!spots.length)break;for(const v of route(cur,spots[0]))await walk(v.x,v.z);
   }
 }
 await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:12000}).catch(async e=>{const detail=await p.evaluate(()=>({actor:window.__auroraDebug.getNearbyActor(),pos:window.__auroraDebug.player.position.asArray(),active:window.__auroraDebug.getPopulationStatus()?.active}));throw Error("actor unavailable "+a.id+" "+JSON.stringify(detail),{cause:e});});}
async function sample(label){const q=await read();samples.push({label,...q});console.log(label,q.x,q.z,q.status.active?.step??"done",q.telemetry.drawCalls);await writeFile(out+"/progress.json",JSON.stringify(samples,null,2));assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;}
async function interact(a){await approach(a);await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const msg=await p.locator("#dialogText").innerText();await p.locator("#dialogClose").tap();await waitMovementReady(p);return msg;}
async function photo(label){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);await premiumCapture(p,label+"-classic");await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await premiumCapture(p,label+"-third");await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert.equal((await read()).status.pending,5);
 for(const [i,t]of DETENTION_TYPES.entries()){
  assert.match(await interact(supervisor),/Comece/);
  assert.equal((await sample(t.id+"-start")).status.serving,true);
  if(i===0){const before=(await read()).save;await p.keyboard.press("1");await p.waitForTimeout(350);assert.deepEqual((await read()).save,before);assert.match(await p.locator("#quickSpellFeedback").innerText(),/Detenção/);}
  for(const [j,a]of t.steps.entries()){
   const msg=await interact(a);assert.match(msg,/realizado manualmente/);const q=await sample(t.id+"-"+j);assert.equal(q.status.active.step,j+1);
   if(j===0){await p.waitForFunction(()=>window.__auroraDebug.getDetentionStatus().visual?.handBound===true,undefined,{timeout:10000});assert((await read()).status.visual.heldItem);if(i===0)await photo("detention-room");}
   if(i===0&&j===2){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).status.active.step,3);}
  }
  assert.match(await interact(supervisor),/detenção foi cumprida/);const q=await sample(t.id+"-done");assert.equal(q.status.completed,i+1);assert.equal(q.status.housePointAdjustment.Aurora,-25);
  if(i===0&&process.env.AURORA_DETENTION_SWEEP_ONLY==="1")break;
 }
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert.deepEqual(data.records[1].detentionProgress,(await read()).save);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("DETENTION_ACTUAL_MOBILE_MANUAL_ACTIONS_SUPERVISOR_RELOAD_EXPORT_PASS",JSON.stringify({completed:(await read()).status.completed,samples:samples.length}));
}finally{await writeFile(out+"/result.json",JSON.stringify({errors,external,samples},null,2));await ctx.close();await browser.close();}
