// Two explicit scenarios: genuine week-one practice, then import that exact
// browser-exported save after replaying calendar events in Node (no travel
// claim between weeks). Movement, teacher, observations and report in each
// scenario use real input; prerequisites are structural engine fixtures.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {ROOTS_ACTORS,ROOTS_TEACHER} from "./src/year2-herbology-roots.js";
import {gardenLocation} from "./src/greenhouse-garden.js";
import {year2AcademicCalendar} from "./src/year2-academic-entry.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {revealGrimoireText} from "./test-paged-ui-helpers.mjs";
import {rootsWeek1Checkpoint,rootsTeacherAnchor,advanceRootsCheckpoint} from "./test-year2-roots-browser-fixture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-year2-roots-browser";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
let ctx,p;const errors=[],external=[],moves=[],samples=[],actions=[];
async function begin(packet){
 assert(validatePortableJourney(packet));if(ctx)await ctx.close();
 ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1});p=await ctx.newPage();
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 await p.addInitScript(({records})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [i,k] of ["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1","aurora-rpg-vitals-v1"].entries())if(records[i])localStorage.setItem(k,JSON.stringify(records[i]));},packet);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("garden");
}
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {room:d.room,x:pos.x,y:pos.y,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),population:d.getPopulationStatus()?.active??[],camera:d.getCameraModeStatus(),telemetry:d.telemetry(),location:document.querySelector("#miniMapCoords")?.textContent,quick:d.getQuickSpells(),roots:d.getYear2RootsStatus()};});
async function ready(room){
 await p.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===r&&d.frameCount>5&&a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal;},room,{timeout:90000});
 await inputReady();
}
async function inputReady(){
 await waitMovementReady(p);await p.waitForFunction(()=>!window.__auroraDebug.getCameraModeStatus()?.transition,null,{timeout:20000,polling:50});
 const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,frame,{timeout:15000,polling:50});
 await waitMovementReady(p);
}
async function sample(label,photo=false){
 const q=await read(),s=await saved(),t=q.telemetry;
 assert(t.activeLights<=3&&t.drawCalls<=150&&t.estimatedSceneResourceMiB<=105,JSON.stringify(t));
 samples.push({label,...q,day:s.actionDay,block:s.actionBlockIndex,departure:s.narrativeProgress?.year1Departure,opening:s.narrativeProgress?.year2Opening,rootsRecord:s.narrativeProgress?.year2Roots});
 if(photo){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);const capture=await read();samples.at(-1).capture={viewport:[1920,1080],render:[capture.telemetry.renderWidth,capture.telemetry.renderHeight],camera:capture.camera};await p.screenshot({path:out+"/"+label+".png",timeout:90000});await p.setViewportSize({width:844,height:390});if(!await p.locator("#dialogClose").isVisible())await inputReady();}
 return q;
}
// Read-only collision query with A* and compressed straight segments. This
// planner cannot write state: all returned waypoints must actually be walked.
async function pathTo(target){
 return p.evaluate(({target})=>{
  const d=window.__auroraDebug,room=d.room,q=d.player.position,start={x:q.x,z:q.z};
  const blocked=(x,z)=>room==="hall"?d.getHallProbe(x,z).blocked:d.getCollisionProbe(x,z).blocked;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clear=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.13));for(let i=0;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;};
  if(!clear(start,start))throw Error("Starting location blocked "+JSON.stringify(start));
  if(clear(start,target))return [target];
  const pitch=.36,open=[],best=new Map(),push=v=>{open.push(v);let i=open.length-1;while(i){const p=(i-1)>>1;if(open[p].f<=open[i].f)break;[open[p],open[i]]=[open[i],open[p]];i=p;}},
    pop=()=>{const r=open[0],last=open.pop();if(open.length){open[0]=last;let i=0;while(2*i+1<open.length){let c=2*i+1;if(c+1<open.length&&open[c+1].f<open[c].f)c++;if(open[c].f>=open[i].f)break;[open[c],open[i]]=[open[i],open[c]];i=c;}}return r;};
  const key=(i,j)=>i+","+j,origin={i:0,j:0,p:start,g:0,f:dist(start,target),parent:null};
  push(origin);best.set(key(0,0),0);let steps=0,found=null;
  while(open.length&&steps++<50000){
   const cur=pop();if(cur.g!==best.get(key(cur.i,cur.j)))continue;
   if(dist(cur.p,target)<1.15&&clear(cur.p,target)){found=cur;break;}
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const i=cur.i+di,j=cur.j+dj,p={x:start.x+i*pitch,z:start.z+j*pitch};
    if(Math.abs(p.x)>70||p.z<-110||p.z>35)continue;
    const k=key(i,j),g=cur.g+Math.hypot(di,dj)*pitch;if(g>=(best.get(k)??Infinity)||!clear(cur.p,p))continue;
    best.set(k,g);push({i,j,p,g,f:g+dist(p,target),parent:cur});
   }
  }
  if(!found)throw Error("No collision-free path "+JSON.stringify({room,start,target,steps}));
  const nodes=[target];for(let n=found;n;n=n.parent)nodes.unshift(n.p);
  let at=nodes.shift(),compact=[];while(nodes.length){let i=nodes.length-1;while(i>0&&!clear(at,nodes[i]))i--;at=nodes[i];compact.push(at);nodes.splice(0,i+1);}
  return compact;
 },{target});
}
async function walk(target,tolerance=.13){
 await inputReady();const from=await read();if(Math.hypot(target.x-from.x,target.z-from.z)<=tolerance)return;
 const box=await p.locator("#touch").boundingBox();assert(box&&box.width>0);const cdp=await ctx.newCDPSession(p),cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38;
 const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});let last=from,best=Infinity,stalled=0,minY=from.y,maxY=from.y,travel=0;
 await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{for(let n=0;n<2600;n++){
   const q=await read(),dx=target.x-q.x,dz=target.z-q.z,dist=Math.hypot(dx,dz);
   assert.equal(q.room,from.room,"Unexpected sector transition while walking");
   minY=Math.min(minY,q.y);maxY=Math.max(maxY,q.y);const delta=Math.hypot(q.x-last.x,q.z-last.z);assert(delta<=.32*Math.max(1,q.frame-last.frame)+.08,"Unexpected position jump");travel+=delta;last=q;
   if(dist<=tolerance){moves.push({room:q.room,from:[from.x,from.y,from.z],to:[q.x,q.y,q.z],target,minY,maxY,travel});return;}
   if(dist<best-.012){best=dist;stalled=0;}else if(++stalled>90)throw Error("Joystick route stalled "+JSON.stringify({target,q,best}));
   const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.94,Math.max(.25,dist*.68+.21));
   await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);
   await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
  }throw Error("Joystick route frame limit "+JSON.stringify({target,last}));
 }finally{await send("touchEnd",[]);await cdp.detach();}
}
async function go(target){for(const point of await pathTo(target))await walk(point);await inputReady();}
async function approach(actor,{location=null}={}){
 // Only walk to actual nearby anchor candidates; do not invoke interaction
 // until the real game resolves the desired actor and the prompt is rendered.
 const distance=q=>Math.hypot(q.x-actor.x,q.z-actor.z);
 const q=await read();if(q.actor===actor.id&&distance(q)<Math.min(actor.radius??1.4,1.4)+.01&&(!location||location(q)))return;
 const candidates=actor.id===ROOTS_TEACHER?[]:[{x:actor.x,z:actor.z}];for(const radius of actor.id===ROOTS_TEACHER?[1.35,1.39,.90,1.12]:[.32,.58,.86,1.12]){if(radius>=(actor.radius??1.45))continue;for(let i=0;i<8;i++)candidates.push({x:actor.x+Math.cos(i*Math.PI/4)*radius,z:actor.z+Math.sin(i*Math.PI/4)*radius});}
 const free=await p.evaluate(c=>c.filter(v=>!window.__auroraDebug.getCollisionProbe(v.x,v.z).blocked),candidates);
 for(const candidate of free.slice(0,16)){
  await go(candidate);const current=await read();if(current.actor===actor.id&&distance(current)<Math.min(actor.radius??1.4,1.4)+.01&&(!location||location(current)))return;
 }
 throw Error("Actor not selected from actual approach "+JSON.stringify({actor,current:await read()}));
}
async function tapActor(id){
 await inputReady();await p.waitForFunction(id=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()===id&&!d.dialogOpen&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none";},id,{timeout:15000,polling:50});
 actions.push({type:"interact",id,at:await read()});await p.locator("#touchInteract").tap();
}
async function close(){await p.locator("#dialogClose").tap();await inputReady();}
async function confirm(sel){await p.locator(sel).waitFor({state:"visible"});await p.locator(sel).tap();}

async function meet(){
 let q=await read();if(!q.population.some(a=>a.id==="faculty-lysandra-florent")){
  // Live population is distance-culled. Approach its canonical idle point
  // via the real collision query, then find the actual visible professor.
  const candidates=Array.from({length:16},(_,i)=>({x:rootsTeacherAnchor.x+Math.cos(i*Math.PI/8)*2.5,z:rootsTeacherAnchor.z+Math.sin(i*Math.PI/8)*2.5}));const free=await p.evaluate(a=>a.filter(q=>!window.__auroraDebug.getCollisionProbe(q.x,q.z).blocked),candidates);free.sort((a,b)=>Math.hypot(q.x-a.x,q.z-a.z)-Math.hypot(q.x-b.x,q.z-b.z));assert(free.length);await go(free[0]);
  await p.waitForFunction(()=>window.__auroraDebug.getPopulationStatus().active.some(a=>a.id==="faculty-lysandra-florent"),null,{timeout:15000});
 }
 for(let attempt=0;attempt<12;attempt++){
  q=await read();const teacher=q.population.find(a=>a.id==="faculty-lysandra-florent"&&a.kind==="teacher");assert(teacher&&teacher.subject==="Herbologia"&&teacher.roomId==="greenhouse-1");
  const dist=Math.hypot(q.x-teacher.x,q.z-teacher.z),prompt=p.locator("#touchInteract");
  if(q.actor===ROOTS_TEACHER&&dist<1.42&&gardenLocation(q.x,q.z).id==="greenhouse-1"&&await prompt.isVisible()){
   try{await prompt.tap({timeout:1800});}catch(error){if(await p.locator("#dialogText").isVisible())throw error;continue;}
   actions.push({type:"interact",id:ROOTS_TEACHER,at:q});
   await confirm("#year2RootsStart");return;
  }
  const candidates=Array.from({length:16},(_,k)=>({x:teacher.x+Math.cos(k*Math.PI/4)*(1.34+.05*Math.floor(k/8)),z:teacher.z+Math.sin(k*Math.PI/4)*(1.34+.05*Math.floor(k/8))}));
  const free=await p.evaluate(c=>c.filter(v=>!window.__auroraDebug.getCollisionProbe(v.x,v.z).blocked),candidates);
  free.sort((a,b)=>Math.hypot(q.x-a.x,q.z-a.z)-Math.hypot(q.x-b.x,q.z-b.z));
  assert(free.length);await go(free[attempt%free.length]);
 }
 throw Error("Real Lysandra teaching prompt was not reachable in the authorized greenhouse");
}
async function observe(i){const a=ROOTS_ACTORS[i];await approach(a);await tapActor(a.id);await p.locator("#dialogText").waitFor({state:"visible"});}
async function exportPacket(){
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const packet=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(packet));return packet;
}
try{
 await begin(rootsWeek1Checkpoint);const baseline=await saved();assert.equal((await read()).roots.view.step,0);assert((await read()).roots.world.models.length===2);
 await meet();await confirm('[data-year2-roots="briefing"]');assert.equal((await saved()).narrativeProgress.year2Roots.events.length,1);await close();
 await observe(0);assert.match(await p.locator("#dialogText").innerText(),/eixo central/);await close();await sample("week1-root-pivot");
 await p.reload({waitUntil:"domcontentloaded"});await ready("garden");assert.equal((await read()).roots.view.step,2);
 await observe(1);assert.match(await p.locator("#dialogText").innerText(),/eixos finos/);await close();const trained=await sample("week1-waiting");assert(trained.roots.view.waitingWeek&&trained.roots.actors.length===0);assert.equal(trained.roots.world,null);
 const exported=await exportPacket();await writeFile(out+"/week1-export.json",JSON.stringify(exported));
 assert.equal(exported.records[1].narrativeProgress.year2Roots.events.length,3);assert.deepEqual(exported.records[1].lessonProgress,baseline.lessonProgress);
 const week2=advanceRootsCheckpoint(exported,2);assert.deepEqual(week2.records[0],exported.records[0]);assert.deepEqual(week2.records[1].narrativeProgress.year2Roots,exported.records[1].narrativeProgress.year2Roots);
 console.log("SCENARIO_BOUNDARY_CALENDAR_ENGINE_REPLAY_FROM_ACTUAL_WEEK1_EXPORT_NOT_CONTINUOUS_PLAY");
 await begin(week2);const initial=await read();assert(!initial.roots.view.waitingWeek&&initial.roots.view.step===3);assert.equal(initial.roots.actors[0].id,ROOTS_ACTORS[2].id);
 await observe(2);await confirm('[data-year2-roots="species"]');assert.equal((await read()).roots.view.step,3);await confirm('[data-year2-roots="structure"]');assert.equal((await read()).roots.view.step,4);await close();
 await meet();await confirm('[data-year2-roots="report"]');assert((await read()).roots.view.done);await close();await sample("week2-report");
 await p.reload({waitUntil:"domcontentloaded"});await ready("garden");assert((await read()).roots.view.done);
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="history"]').tap();assert((await revealGrimoireText(p,"Identificação por raízes")).includes("Identificação por raízes"));await p.locator("#bookClose").tap();
 const final=await exportPacket();await writeFile(out+"/week2-export.json",JSON.stringify(final));assert.equal(final.records[1].narrativeProgress.year2Roots.events.length,5);
 for(const k of ["lessonProgress","academicAccess"])assert.deepEqual(final.records[1][k],baseline[k]);for(const k of ["year1Departure","year2Opening","year2AcademicEntry"])assert.deepEqual(final.records[1].narrativeProgress[k],baseline.narrativeProgress[k]);
 assert.equal(year2AcademicCalendar(final.records[1].narrativeProgress,narrativeFacts(final.records[1],final.records[2])).week,2);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("YEAR2_ROOTS_REAL_TEACHER_PHYSICAL_TOUCH_WEEK1_WEEK2_RELOAD_EXPORT_PASS",{moves:moves.length,scenarios:2});
}finally{await writeFile(out+"/report.json",JSON.stringify({moves,samples,actions,errors,external},null,2));await browser.close();}
