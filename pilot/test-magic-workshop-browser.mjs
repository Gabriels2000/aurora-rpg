import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {MAGIC_WORKSHOP_IDS,magicWorkshopView} from "./src/magic-workshop.js";
import {magicWorkshopFixture} from "./test-magic-workshop-fixture.mjs";
import {practiceActor} from "./src/practice-progress.js";
import {castleMagicTarget} from "./src/castle-magic-progress.js";
import {academicBlocked} from "./src/academic-sectors.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {teachingCheckpoint,openPresentLesson} from "./teaching-test-helpers.mjs";
import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-magic-workshop";
await mkdir(out,{recursive:true});const number=Number(process.env.AURORA_MAGIC_WORKSHOP_NUMBER||16),lesson=MAGIC_WORKSHOP_IDS[number-16];assert(lesson);
let progress=emptyLessonProgress();for(const l of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<number))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(progress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);progress=r.progress;}
const f=magicWorkshopFixture(progress),base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let seed={...base,academicAccess:f.access,lessonProgress:progress,narrativeProgress:{...emptyNarrativeProgress(),spellPractice:f.practice,...(number>21?{castleMagic: number===27?{version:1,completed:["castle-refectio-reading-disc"]}:f.castle}:{})}};
while(seed.actionDay<114){const block=seed.actionBlockIndex,r=calendarAction(seed,wallet,{type:block===11?"rest":"next-period",expectedDay:seed.actionDay,expectedPeriod:block,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);seed={...seed,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(seed,wallet,LESSONS.find(l=>l.id===lesson)),story=cp.story;
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,position:cp.position});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getPracticeStatus(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(room="academic-floor-4"){await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>5;},room,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,yaw:d.player.rotation.y,actor:d.getNearbyActor(),room:d.room};});
async function walk(x,z,tol=.23){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<310;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<=tol){moves.push({start,to:q,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.28*Math.max(1,next.frame-prior.frame)+.08);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
// Test-only path planner uses the exact authored collision map. Every
// waypoint is then reached with actual analog input, never a debug teleport.
function route(start,goal,blocked){
 const step=.35,key=(x,z)=>x+","+z,point=(x,z)=>({x:x*step,z:z*step});
 const clear=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.12));return Array.from({length:n+1},(_,i)=>i/n).every(t=>!blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t));};
 if(clear(start,goal))return [goal];
 const grid=p=>{const x=Math.round(p.x/step),z=Math.round(p.z/step),options=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const q=point(x+i,z+j);if(clear(p,q))options.push({x:x+i,z:z+j,d:Math.hypot(p.x-q.x,p.z-q.z)});}options.sort((a,b)=>a.d-b.d);assert(options.length,"No walkable grid near route endpoint");return options[0];};
 const from=grid(start),to=grid(goal),root=key(from.x,from.z),dest=key(to.x,to.z),queue=[from],prev=new Map([[root,null]]),coords=new Map([[root,from]]);
 for(let i=0;i<queue.length&&queue.length<100000;i++){const q=queue[i],k=key(q.x,q.z);if(k===dest)break;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q.x+dx,z=q.z+dz,n=key(x,z);if(prev.has(n)||!clear(point(q.x,q.z),point(x,z)))continue;prev.set(n,k);coords.set(n,{x,z});queue.push({x,z});}
 }
 assert(prev.has(dest),"No legitimate route");let path=[];for(let k=dest;k;k=prev.get(k)){const q=coords.get(k);path.push(point(q.x,q.z));}path.reverse();path.push(goal);
 const out=[];for(let i=0,at=start;i<path.length;){let j=i;while(j+1<path.length&&clear(at,path[j+1]))j++;assert(clear(at,path[j]));out.push(path[j]);at=path[j];i=j+1;}return out;
}
const interact=()=>page.locator("#touchInteract").tap(),close=()=>page.locator("#dialogClose").tap(),tap=id=>tapLessonAction(page,id);
async function travel(goal){const q=await read(),blocked=q.room==="hall"?(x,z)=>hallBlocked(x,z):(x,z)=>academicBlocked("academic-floor-4",x,z,f.plan);for(const p of route(q,goal,blocked))await walk(p.x,p.z,.12);}
async function reach(actor,pose=false,target=null){
 if(pose){const sign=Math.sign(actor.x-target.x);await travel({x:actor.x+sign*.8,z:actor.z});}
 await travel(actor);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor.id,{timeout:30000});await waitMovementReady(page);
}
async function teacher(){const current=await read();if(current.room==="academic-floor-4")await travel(cp.position);await openPresentLesson(page,lesson);}
async function use(spell){await page.locator("#quickSpellToggle").tap();await page.locator('[data-quick-spell="'+spell+'"]').tap();await page.locator("#magic").tap();}
async function daily(task){
 const exit=f.plan.actors.find(a=>a.id==="academic-return");assert(exit);await reach(exit);await interact();await ready("hall");
 const t=castleMagicTarget(task.target);await reach(t);await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,"daily-rosacea-before");
 if((await saved()).narrativeProgress.castleMagic?.completed.includes(t.id))await interact();else await use(t.spell);await page.locator("#dialogClose").waitFor({state:"visible"});await page.waitForFunction(id=>window.__auroraDebug.getCastleMagicStatus().geometry.entries.find(e=>e.id===id)?.amount===1,t.id,{timeout:30000});await premiumCapture(page,"daily-rosacea-after");
 assert((await saved()).narrativeProgress.castleMagic.completed.includes(t.id));await close();await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
 await reach({id:"grand-stairs",x:0,z:-53.2});await interact();await page.locator('[data-academic-sector="academic-floor-4"]').tap();await ready();
}
try{
 console.log("STRUCTURAL_CHECKPOINT_PRIOR_MAGIC_LESSONS_AND_ORIGINAL_PRACTICES_NOT_BROWSER_COMPLETION",number-1,story.actionDay);
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await teacher();for(let i=0;i<3;i++)await tap("continue");
 const l=LESSONS.find(l=>l.id===lesson);
 for(const phase of [3,4,7]){
  assert(await page.locator("[data-physical-requirement=magic-workshop]").isVisible());await page.locator("[data-lesson-action=magic-workshop-return]").tap();await waitMovementReady(page);
  let v;while((v=magicWorkshopView((await saved()).lessonProgress,lesson))){
   assert.equal(v.stage,phase);const {task,station}=v;
   if(task.kind==="castle"){await daily(task);continue;}
   const actor=practiceActor(station);await reach(actor,task.pose,station);
   const before=(await saved()).lessonProgress,prior=await page.evaluate(id=>window.__auroraDebug.getPracticeStatus().find(s=>s.id===id),actor.id);
   await interact();
   if(task.kind==="cast"){
    await page.locator("#practiceChallenge[open]").waitFor({state:"visible"});await page.locator("#practiceAlign").tap();assert.match(await page.locator("#practiceChallengeFeedback").innerText(),/desalinhado/);assert.deepEqual((await saved()).lessonProgress,before);
    await playPracticeChallenge(page,task.profile,{touch:true,onChargeError:async message=>{
      console.log("RETRY_CHARGE",task.profile,message);
      assert.deepEqual((await saved()).lessonProgress,before);
    }});
    await page.waitForFunction(({id,n})=>window.__auroraDebug.getPracticeStatus().some(s=>s.id===id&&s.casts===n&&s.done),{id:actor.id,n:prior.casts+1},{timeout:30000});
    await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,"magic-"+number+"-"+phase+"-"+v.step+"-response");await page.setViewportSize({width:844,height:390});
   }
   await page.locator("#dialogClose").waitFor({state:"visible"});const after=(await saved()).lessonProgress;assert.equal(after.magicWorkshop.steps[v.index],v.step+1);
   const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);captures.push({phase,task,tele});
   await close();await waitMovementReady(page);
   if(phase===4&&v.step===0){await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).lessonProgress.magicWorkshop.steps[v.index],1);}
  }
  await teacher();await tap(l.stages[phase].correct);if(phase===4){await tap("continue");await tap("continue");}
 }
 assert.equal((await saved()).lessonProgress.records[lesson].stage,8);assert.deepEqual((await saved()).narrativeProgress.spellPractice,story.narrativeProgress.spellPractice);await page.locator("#lessonDialog header button").tap();if(await page.locator("#todayClose").isVisible())await page.locator("#todayClose").tap();await waitMovementReady(page);
 await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.equal(data.records[1].lessonProgress.records[lesson].stage,8);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("MAGIC_WORKSHOP_REAL_TEACHER_TOUCH_CHALLENGE_RESPONSE_RELOAD_EXPORT_PASS",JSON.stringify({lesson,moves:moves.length,captures}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
