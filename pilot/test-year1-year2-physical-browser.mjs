import {premiumCapture} from "./premium-capture.mjs";
// One explicit structural checkpoint: 280 lessons and 20 assessments are
// replayed in Node, not claimed as browser completion. From that checkpoint,
// all closure/opening travel and choices use the live joystick and UI only.
// No script changes player positions, time, permissions, or progress.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {buildYear1FullCheckpoint} from "./test-year1-full-checkpoint.mjs";
import {YEAR1_DEPARTURE_ANCHORS,year1Report,year1DepartureDone} from "./src/year1-departure.js";
import {YEAR2_OPENING_STEPS,year2OpeningView} from "./src/year2-greenhouse-opening.js";
import {plan as hallPlan} from "./src/reception.js";
import {grandStairReturn,staircaseLandings} from "./src/grand-staircase.js";
import {gardenGate,gardenLocation} from "./src/greenhouse-garden.js";
import {schoolClock,GARDEN_TEACHING_ROUTES} from "./src/school-population.js";
import {narrativeFacts,narrativeView} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
const seed=buildYear1FullCheckpoint(),{story,wallet,position}=seed;
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-year1-year2-physical";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[],external=[],moves=[],samples=[],actions=[],periods=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [key,data] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(key,JSON.stringify(data));},{story,wallet,position});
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
 samples.push({label,...q,day:s.actionDay,block:s.actionBlockIndex,departure:s.narrativeProgress?.year1Departure,opening:s.narrativeProgress?.year2Opening});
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
async function leaveFloor2(){
 await approach({id:"academic-return",x:-2.25,z:5.6,radius:1.35});await tapActor("academic-return");await ready("hall");
 const landing=await read();assert(Math.abs(landing.x-grandStairReturn.x)<.25&&Math.abs(landing.z-grandStairReturn.z)<.25&&landing.y>2.7);
 await walk({x:grandStairReturn.x,z:-49.0});const bottom=await read();assert(bottom.y<.12);assert(moves.at(-1).maxY-moves.at(-1).minY>2.5);
}
async function climbFloor2(){
 await go({x:grandStairReturn.x,z:-48.8});await walk(grandStairReturn);const landing=await read();assert(landing.y>2.7);assert(moves.at(-1).maxY-moves.at(-1).minY>2.5);
 const west=staircaseLandings[0];assert.equal(landing.actor,west.id);await tapActor(west.id);await ready("academic-floor-2");
}
const coord=YEAR1_DEPARTURE_ANCHORS[0],director=YEAR1_DEPARTURE_ANCHORS[1];
const anchor=a=>({...a,id:a.actor});
const countOpening=async()=>((await saved()).narrativeProgress.year2Opening?.events.length??0);
async function ensureHerbologyPeriod(){
 for(let n=0;n<12;n++){
  const current=await saved();if(schoolClock(current).subject==="Herbologia")return;
  assert(current.actionBlockIndex<11,"No more daytime periods; no time/bed fixture injected");
  await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=rest]").tap();const next=p.locator("#academicNextPeriod");assert(await next.isEnabled());await next.tap();
  await p.waitForFunction(({day,period})=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return s.actionDay===day&&s.actionBlockIndex===period+1;},{day:current.actionDay,period:current.actionBlockIndex},{timeout:20000});
  periods.push({day:current.actionDay,from:current.actionBlockIndex,to:current.actionBlockIndex+1});await p.locator("#todayClose").tap();await inputReady();
 }
 throw Error("No scheduled Herbology period found");
}
async function approachTeacher(){
 await ensureHerbologyPeriod();
 const personId="faculty-lysandra-florent",actorId="school-citizen-"+personId;
 const route=GARDEN_TEACHING_ROUTES.find(r=>r.preferredId===personId&&r.teachingSubject==="Herbologia");assert(route?.idle);
 const pos=await read();
 if(!pos.population.some(a=>a.id===personId)){
  // The garden entry and reserve trail can be outside the population
  // streaming radius. Walk to the canonical greenhouse route first.
  const candidates=Array.from({length:16},(_,i)=>({x:route.idle.x+Math.cos(i*Math.PI/8)*2.5,z:route.idle.z+Math.sin(i*Math.PI/8)*2.5})).filter(q=>gardenLocation(q.x,q.z).id==="greenhouse-1");
  const free=await p.evaluate(c=>c.filter(v=>!window.__auroraDebug.getCollisionProbe(v.x,v.z).blocked),candidates);
  free.sort((a,b)=>Math.hypot(pos.x-a.x,pos.z-a.z)-Math.hypot(pos.x-b.x,pos.z-b.z));assert(free.length);
  await go(free[0]);console.log("YEAR2_OPENING_TEACHER_STREAMING_REAL_ROUTE",JSON.stringify({from:[pos.x,pos.z],to:free[0]}));
 }
 await p.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.id==="faculty-lysandra-florent"&&a.kind==="teacher"&&a.roomId==="greenhouse-1"&&a.subject==="Herbologia"),null,{timeout:30000});
 for(let attempt=0;attempt<12;attempt++){
  const q=await read(),a=q.population.find(a=>a.id===personId);assert(a?.roomId==="greenhouse-1"&&a.subject==="Herbologia");
  const distance=Math.hypot(q.x-a.x,q.z-a.z),prompt=p.locator("#touchInteract");
  if(q.actor===actorId&&distance<1.49&&gardenLocation(q.x,q.z).id==="greenhouse-1"&&await prompt.isVisible()){
   assert.equal(schoolClock(await saved()).subject,"Herbologia");
   try{await prompt.tap({timeout:1800});}catch(error){if(await p.locator("#dialogText").isVisible())throw error;continue;}
   actions.push({type:"interact",id:actorId,at:q});
   await p.locator("#dialogText").waitFor({state:"visible",timeout:15000});return;
  }
  const candidates=Array.from({length:16},(_,k)=>({x:a.x+Math.cos(k*Math.PI/4)*(1.34+.08*Math.floor(k/8)),z:a.z+Math.sin(k*Math.PI/4)*(1.34+.08*Math.floor(k/8))})).filter(q=>gardenLocation(q.x,q.z).id==="greenhouse-1");
  const free=await p.evaluate(c=>c.filter(v=>!window.__auroraDebug.getCollisionProbe(v.x,v.z).blocked),candidates);free.sort((a,b)=>Math.hypot(q.x-a.x,q.z-a.z)-Math.hypot(q.x-b.x,q.z-b.z));assert(free.length);
  await go(free[attempt%free.length]);
 }
 throw Error("Live Lysandra prompt was not reachable at the scheduled greenhouse");
}
try{
 console.log("YEAR1_280_20_ENGINE_CHECKPOINT_NOT_BROWSER_TRAVERSAL",JSON.stringify({position,calendar:[story.actionDay,story.actionBlockIndex]}));
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("academic-floor-2");const first=await sample("checkpoint");const baseline=await saved();
 assert.equal(baseline.narrativeProgress.year1Departure,undefined);assert.equal(baseline.narrativeProgress.year2Opening,undefined);assert.deepEqual(baseline.lessonProgress,story.lessonProgress);assert(year1Report(baseline.narrativeProgress,narrativeFacts(baseline,wallet)).ready);
 await approach(anchor(coord));await tapActor(coord.actor);await confirm("#year1DepartureReport");assert.equal((await saved()).narrativeProgress.year1Departure,undefined);
 await confirm('[data-year1-departure="'+coord.actor+'"]');assert.equal((await saved()).narrativeProgress.year1Departure.records.length,1);await sample("01-coordination-signed",true);await close();
 await leaveFloor2();await approach(anchor(director));await tapActor(director.actor);await confirm('[data-year1-departure="'+director.actor+'"]');
 let s=await saved(),facts=narrativeFacts(s,wallet);assert(year1DepartureDone(s.narrativeProgress,facts));assert.equal(narrativeView(s.narrativeProgress,facts).completedChapters,12);assert.equal(s.narrativeProgress.year2Opening,undefined);
 await sample("02-director-year1-closed",true);
 const beforeEnding=await saved(),cameraBefore=(await read()).camera.mode;
 await p.setViewportSize({width:1920,height:1080});await p.locator("#dialogClose").tap();
 await p.waitForFunction(()=>window.__auroraDebug.getYear1EndingStatus()?.active,null,{timeout:15000});
 const endingCamera=await p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,s=c.getScene(),e=s.getEngine();return{position:c.position.asArray(),target:c.target.asArray(),alpha:c.alpha,beta:c.beta,radius:c.radius,clip:[c.minZ,c.maxZ],ortho:[c.orthoLeft,c.orthoRight,c.orthoTop,c.orthoBottom],active:s.getActiveMeshes().length,canvasVisibility:getComputedStyle(e.getRenderingCanvas()).visibility,canvasOpacity:getComputedStyle(e.getRenderingCanvas()).opacity,ending:d.getYear1EndingStatus()};});
 console.log("YEAR1_REAL_CINEMATIC_CAMERA",JSON.stringify(endingCamera));
 assert(endingCamera.position.every(Number.isFinite)&&endingCamera.target.every(Number.isFinite),"Actual runtime camera coordinates must be finite");
 assert(endingCamera.active>0&&endingCamera.canvasVisibility==="visible"&&endingCamera.canvasOpacity!=="0");
 await premiumCapture(p,"02b-final-cinematic-real");
 await p.waitForFunction(()=>!window.__auroraDebug.getYear1EndingStatus()?.active,null,{timeout:20000});
 const afterEnding=await saved();
 assert(afterEnding.updatedAt>=beforeEnding.updatedAt,"ordinary autosave timestamp must not regress");
 const {updatedAt:beforeClock,...beforeAcademic}=beforeEnding,{updatedAt:afterClock,...afterAcademic}=afterEnding;
 assert.deepEqual(afterAcademic,beforeAcademic,"Cinematic cannot modify academic state (only ordinary autosave timestamp may advance)");
 const cinematicPNG=(await readFile(out+"/02b-final-cinematic-real.png")).toString("base64");
 const visual=await p.evaluate(async base64=>{const img=new Image();img.src="data:image/png;base64,"+base64;await img.decode();const c=document.createElement("canvas");c.width=96;c.height=54;const ctx=c.getContext("2d");ctx.drawImage(img,0,0,96,54);const a=ctx.getImageData(15,5,66,34).data,bins=new Set();let nonBackground=0;for(let i=0;i<a.length;i+=4){bins.add([a[i]>>4,a[i+1]>>4,a[i+2]>>4].join(","));if(Math.max(a[i],a[i+1],a[i+2])>48)nonBackground++;}return {bins:bins.size,nonBackground,total:a.length/4};},cinematicPNG);
 assert(visual.bins>=12&&visual.nonBackground>visual.total*.20,"Cinematic must render real visible geometry "+JSON.stringify(visual));
 assert.equal((await read()).camera.mode,cameraBefore);
 await p.setViewportSize({width:844,height:390});await inputReady();
 await climbFloor2();await approach(anchor(coord));await tapActor(coord.actor);await confirm("#year2OpeningStart");await confirm('[data-year2-opening="return-commitment"]');assert.equal(await countOpening(),1);await sample("03-year2-commitment",true);await close();
 await leaveFloor2();await approach(hallPlan.anchors.exit);await tapActor("exit");await ready("court");
 await approach(gardenGate);await tapActor(gardenGate.id);await ready("garden");
 await approachTeacher();await confirm('[data-year2-opening="lysandra-briefing"]');assert.equal(await countOpening(),2);await sample("04-lysandra-briefing",true);await close();
 for(let index=2;index<6;index++){
  const step=YEAR2_OPENING_STEPS[index];await approach(step.actor,{location:v=>gardenLocation(v.x,v.z).id===step.location});
  await tapActor(step.actor.id);await p.locator("#dialogText").waitFor({state:"visible"});assert.equal(await countOpening(),index+1,step.id);await sample("0"+(index+3)+"-"+step.id,true);await close();
  if(index===3){const before=await saved(),at=await read();await p.reload({waitUntil:"domcontentloaded"});await ready("garden");assert.deepEqual((await saved()).narrativeProgress.year2Opening,before.narrativeProgress.year2Opening);const q=await read();assert(Math.hypot(q.x-at.x,q.z-at.z)<.15);}
 }
 await approachTeacher();await confirm('[data-year2-opening="claim"]');assert.equal(await countOpening(),6);
 await confirm('[data-year2-opening="compare"]');assert.equal(await countOpening(),7);await sample("09-lysandra-report",true);await close();
 s=await saved();facts=narrativeFacts(s,wallet);const opening=year2OpeningView(s.narrativeProgress,facts),report=year1Report(s.narrativeProgress,facts);assert(opening.done&&opening.approach==="compare");assert(report.ready&&report.completedLessons===280&&report.exams===20);assert.deepEqual(s.academicAccess,baseline.academicAccess);assert.deepEqual(s.lessonProgress,baseline.lessonProgress);assert.equal(s.year,baseline.year);assert.deepEqual((await read()).quick.learned,first.quick.learned);
 const expected=structuredClone(s.narrativeProgress);delete expected.year1Departure;delete expected.year2Opening;assert.deepEqual(expected,baseline.narrativeProgress,"Opening cannot grant unexpected story rewards or seal");
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const backup=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(validatePortableJourney(backup),backup);assert.deepEqual(backup.records[1].narrativeProgress.year2Opening,s.narrativeProgress.year2Opening);assert.deepEqual(backup.records[1].narrativeProgress.year1Departure,s.narrativeProgress.year1Departure);assert.deepEqual(backup.records[2],wallet);
 await writeFile(out+"/portable-journey.json",JSON.stringify(backup,null,2));
 await p.locator('#journey form button').tap();await inputReady();await p.reload({waitUntil:"domcontentloaded"});await ready("garden");assert.deepEqual((await saved()).narrativeProgress.year2Opening,s.narrativeProgress.year2Opening);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("YEAR1_CLOSURE_AND_YEAR2_OPENING_CONTINUOUS_REAL_TOUCH_TWO_RECORDS_SEVEN_EVENTS_REJECTED_CAUSE_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,actions:actions.length,periods,opening}));
}finally{await writeFile(out+"/report.json",JSON.stringify({checkpoint:"Engine replay only; browser begins at Coordination, continuous route thereafter",moves,actions,samples,periods,errors,external},null,2));await ctx.close();await browser.close();}
