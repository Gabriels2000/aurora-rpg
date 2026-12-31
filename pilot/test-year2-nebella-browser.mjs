import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {buildNebellaCheckpoint,magicaCheckpoint} from "./test-year2-nebella-browser-fixture.mjs";
import {NEBELLA_SPEC,NEBELLA_STATION,nebellaAcademicView,nebellaAcademicAction} from "./src/year2-nebella.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {year2AcademicCalendar} from "./src/year2-academic-entry.js";
import {academicPlan,academicLocation,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {schoolClock} from "./src/school-population.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {drawGesture} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
// The only seeded states are explicitly identified prerequisite checkpoints.
// Week 2 continues the real week-1 export, using the calendar engine in
// between scenarios. No write to position, clock, story, actor, or world
// during either measured browser traversal.
const seed=buildNebellaCheckpoint(),url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-year2-nebella";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
let ctx,p,wallet=seed.wallet,plan=seed.plan;const errors=[],external=[],moves=[],samples=[],actions=[],scenarios=[];
async function openScenario(file,label){
 assert.deepEqual(validatePortableJourney(structuredClone(file)),file);
 const [position,story,w,vitals]=file.records;wallet=w;plan=academicPlan("academic-floor-4",academicStateFromSave(story,wallet));
 ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1});p=await ctx.newPage();
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 await p.addInitScript(({story,wallet,position,vitals})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",vitals??{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,position,vitals});
 scenarios.push({label,day:story.actionDay,period:story.actionBlockIndex,position,priorNebella:story.narrativeProgress.year2Nebella??null});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("academic-floor-4");
}
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {room:d.room,x:pos.x,y:pos.y,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),population:d.getPopulationStatus()?.active??[],camera:d.getCameraModeStatus(),telemetry:d.telemetry(),location:document.querySelector("#miniMapCoords")?.textContent,quick:d.getQuickSpells()};});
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
 samples.push({label,...q,day:s.actionDay,block:s.actionBlockIndex,nebella:s.narrativeProgress?.year2Nebella,model:await p.evaluate(()=>window.__auroraDebug.getNebellaStatus())});
 if(photo){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(80);const capture=await read();samples.at(-1).capture={viewport:[1920,1080],render:[capture.telemetry.renderWidth,capture.telemetry.renderHeight],camera:capture.camera};await premiumCapture(p,label);await p.setViewportSize({width:844,height:390});if(!await p.locator("#dialogClose").isVisible())await inputReady();}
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
 const q=await read();if(q.actor===actor.id&&(!location||location(q)))return;
 const candidates=[{x:actor.x,z:actor.z}];for(const radius of [.32,.58,.86,1.12]){if(radius>=(actor.radius??1.45))continue;for(let i=0;i<8;i++)candidates.push({x:actor.x+Math.cos(i*Math.PI/4)*radius,z:actor.z+Math.sin(i*Math.PI/4)*radius});}
 const free=await p.evaluate(c=>c.filter(v=>!window.__auroraDebug.getCollisionProbe(v.x,v.z).blocked),candidates);
 for(const candidate of free.slice(0,16)){
  await go(candidate);const current=await read();if(current.actor===actor.id&&(!location||location(current)))return;
 }
 throw Error("Actor not selected from actual approach "+JSON.stringify({actor,current:await read()}));
}
async function tapActor(id){
 await inputReady();await p.waitForFunction(id=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()===id&&!d.dialogOpen&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none";},id,{timeout:15000,polling:50});
 actions.push({type:"interact",id,at:await read()});await p.locator("#touchInteract").tap();
}
async function close(){await p.locator("#dialogClose").tap();await inputReady();}
async function confirm(sel){await p.locator(sel).waitFor({state:"visible"});await p.locator(sel).tap();}

async function state(){const s=await saved();return {story:s,view:nebellaAcademicView(s.narrativeProgress.year2Nebella,s.narrativeProgress,narrativeFacts(s,wallet)),record:s.narrativeProgress.year2Nebella};}
async function teacher(){
 const before=await state();assert(before.view.teaching);
 await p.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.id==="faculty-celestine-arvand"&&a.kind==="teacher"&&a.roomId==="sala_de_magia_i"&&a.subject==="Magia"),null,{timeout:30000});
 // The teacher is a live scheduled NPC. She may move after the first
 // approach, especially on returning from the practice station. Reacquire
 // her actual current position and visible prompt, never teleport or retry
 // an interaction that has already been sent.
 let selected=false;
 for(let attempt=0;attempt<4&&!selected;attempt++){
  const a=(await read()).population.find(a=>a.id==="faculty-celestine-arvand");assert(a);
  const id="school-citizen-"+a.id;
  await approach({id,x:a.x,z:a.z,radius:1.45},{location:v=>academicLocation(plan.id,v.x,v.z,plan).id==="sala_de_magia_i"});
  await inputReady();selected=await p.waitForFunction(id=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract");return d.getNearbyActor()===id&&!d.dialogOpen&&!d.getCameraModeStatus()?.transition&&b&&getComputedStyle(b).display!=="none";},id,{timeout:5000,polling:50}).then(()=>true).catch(()=>false);
  if(!selected)console.log("NEBELLA_TEACHER_REACQUIRE",attempt,JSON.stringify(await read()));
 }
 assert(selected,"Live Celestine prompt unavailable after physical approaches");
 await tapActor("school-citizen-faculty-celestine-arvand");await confirm("#nebellaTeacherStart");
}
async function waitCount(count){
 await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.year2Nebella?.events.length===n,count,{timeout:25000,polling:50});
 const v=await state();assert.equal(v.view.count,count);return v;
}
async function exportFile(label){
 await inputReady();await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const file=JSON.parse(await readFile(await d.path(),"utf8"));assert.deepEqual(validatePortableJourney(structuredClone(file)),file);await writeFile(out+"/"+label+".json",JSON.stringify(file,null,2));return file;
}
function sampleTrace(pattern){return pattern.points.flatMap((a,i,points)=>i===points.length-1?[a]:Array.from({length:12},(_,j)=>a.map((v,k)=>v+(points[i+1][k]-v)*j/12)));}
async function checkNoGlobal(){const q=await read();assert(!JSON.stringify(q.quick).toLowerCase().includes("nebella"));}
async function physicalStep(s,index){
 await p.waitForFunction(()=>window.__auroraDebug.getNebellaStatus()?.model!==null,null,{timeout:20000});
 await approach(NEBELLA_STATION,{location:v=>academicLocation(plan.id,v.x,v.z,plan).id===NEBELLA_STATION.roomId});
 await sample("nebel-"+s.id+"-before",true);
 const snapshot=await state();assert.equal(snapshot.view.next.id,s.id);
 const q=await read(),offer=nebellaAcademicAction(snapshot.record,snapshot.story.narrativeProgress,narrativeFacts(snapshot.story,wallet),{actor:NEBELLA_STATION,room:NEBELLA_STATION.room,location:NEBELLA_STATION.roomId,position:{x:q.x,y:q.y,z:q.z},isBlocked:(x,z)=>academicBlocked(plan.id,x,z,plan),supervised:true,type:"interact"});
 assert.equal(offer.section,s.section);
 await tapActor(NEBELLA_STATION.id);await confirm('[data-nebella-section="'+((s.section+1)%3)+'"]');
 assert.equal((await state()).view.count,index);assert.match(await p.locator("#dialogText").innerText(),/campo indicado/);
 // Pre-size to 1920x1080 before final response; no delayed resize needed
 // after the hold period begins. The actual 3D frame is captured.
 await p.setViewportSize({width:1920,height:1080});
 await confirm('[data-nebella-section="'+s.section+'"]');
 if(s.kind==="gesture"){
  const modal=p.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});
  const trace=sampleTrace(offer.pattern),button=modal.locator(".gesture-controls button[data-lesson-action]");
  await drawGesture(p,modal.locator(".gesture-board"),trace.slice().reverse());await button.tap();
  await p.waitForFunction(()=>document.querySelector("#defensePracticeDialog[open] .defense-feedback")?.textContent.includes("Gesto recusado"),null,{timeout:15000});
  assert.equal((await state()).view.count,index);
  await drawGesture(p,modal.locator(".gesture-board"),trace);await button.tap();
  await modal.waitFor({state:"hidden",timeout:15000});
 }
 // Observe model state while in motion if available; the model receipt
 // must be produced by the animation, not by the UI gesture alone.
 const response=await p.evaluate(()=>window.__auroraDebug.getNebellaStatus());
 samples.push({label:"nebel-"+s.id+"-after-input",response,at:await read()});
 if(response.model?.active)assert.equal((await state()).view.count,index);
 await waitCount(index+1);
 const final=await p.evaluate(()=>window.__auroraDebug.getNebellaStatus());
 assert(final.model,"Mist model vanished before response evidence");assert.equal(final.model.section,s.section);assert.equal(final.model.visible.filter(Boolean).length,2);assert(!final.model.visible[s.section]);assert(final.model.triangles===228&&final.model.batches<=4);
 samples.push({label:"nebel-"+s.id+"-response",model:final,at:await read()});
 await premiumCapture(p,"nebel-"+s.id+"-response");
 await p.setViewportSize({width:844,height:390});await inputReady();await checkNoGlobal();
}
async function runSteps(start,end){
 for(let i=start;i<end;i++){
  const s=NEBELLA_SPEC.steps[i],prior=await state();assert.equal(prior.view.count,i);assert.equal(prior.view.next.id,s.id);assert(prior.view.teaching);
  if(s.kind==="teacher"){
   await teacher();
   if(s.id!=="begin"){await confirm('[data-nebella-teacher="all"]');assert.equal((await state()).view.count,i);await confirm('[data-nebella-teacher="local"]');}
   else await confirm('[data-nebella-teacher="confirm"]');
   await waitCount(i+1);await sample("nebel-"+s.id+"-teacher",true);await close();
  }else await physicalStep(s,i);
  assert.deepEqual((await saved()).narrativeProgress.year2AcademicEntry,seed.story.narrativeProgress.year2AcademicEntry);
  if(i===1||i===5){const before=(await state()).record;await p.reload({waitUntil:"domcontentloaded"});await ready("academic-floor-4");assert.deepEqual((await state()).record,before);}
 }
}
try{
 console.log("NEBELLA_STRUCTURAL_CHECKPOINT_YEAR1_AND_ENTRY_NO_PLAYTHROUGH_CLAIM",seed.story.actionDay,seed.story.actionBlockIndex);
 await openScenario(seed.file,"week1-magia");
 assert.equal((await state()).view.count,0);await checkNoGlobal();await runSteps(0,4);
 assert((await state()).view.awaitingWeek);assert(!(await state()).view.mastered);
 await p.waitForFunction(()=>window.__auroraDebug.getNebellaStatus()?.model===null,null,{timeout:15000});
 const week1=await exportFile("week1-real-export");await ctx.close();ctx=null;
 // Between two explicit scenarios only: advance the exported story via the
 // real academic engine, using legal rest/period receipts. Preserve exact
 // world position, lesson/competency, inventory, permissions and vitals.
 const next=magicaCheckpoint(week1.records[1],week1.records[2],2),week2={format:"Aurora.1",records:[week1.records[0],next.story,...week1.records.slice(2)]};
 assert.deepEqual(next.story.narrativeProgress.year2Nebella,week1.records[1].narrativeProgress.year2Nebella);
 assert.deepEqual(next.story.academicAccess,week1.records[1].academicAccess);
 assert.deepEqual(next.story.lessonProgress,week1.records[1].lessonProgress);
 assert.deepEqual(validatePortableJourney(structuredClone(week2)),week2);
 await writeFile(out+"/week2-structural-calendar-checkpoint.json",JSON.stringify({calendarActions:next.count,file:week2},null,2));
 console.log("WEEK2_EXPLICIT_BETWEEN_SCENARIOS_CALENDAR_ENGINE_ONLY",next.count,next.story.actionDay,next.story.actionBlockIndex);
 await openScenario(week2,"week2-magia");
 assert.equal((await state()).view.count,4);await runSteps(4,8);
 assert((await state()).view.mastered);await checkNoGlobal();
 await p.waitForFunction(()=>window.__auroraDebug.getNebellaStatus()?.model===null,null,{timeout:15000});
 const record=(await state()).record;await p.reload({waitUntil:"domcontentloaded"});await ready("academic-floor-4");assert.deepEqual((await state()).record,record);assert((await state()).view.mastered);
 const final=await exportFile("week2-real-export");assert.equal(final.records[1].narrativeProgress.year2Nebella.events.length,8);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("YEAR2_NEBELLA_TWO_PHYSICAL_SCENARIOS_REAL_TEACHER_GESTURES_LOCAL_MODEL_RELOAD_EXPORT_PASS",JSON.stringify({scenarios,moves:moves.length,record,samples:samples.length}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({scenarios,moves,samples,actions,errors,external},null,2));if(ctx)await ctx.close();await browser.close();}
