import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS as A,ASTRONOMY_SECTOR} from "./src/astronomy-practice.js";
import {astronomyStory,astronomyAccess,astronomyPlan} from "./test-astronomy-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-astronomy";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let legacy=emptyLessonProgress();for(const id of ASTRONOMY_IDS.slice(0,4)){const lesson=LESSONS.find(l=>l.id===id);for(const stage of lesson.stages)for(const id2 of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=fixtureAction(legacy,id,{type:stage.type==="dialogue"?"continue":"select",id:id2});assert(r.ok);legacy=r.progress;}}legacy={...legacy,astronomyPractice:{...legacy.astronomyPractice,steps:legacy.astronomyPractice.steps.slice(0,4)}};
const story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress:legacy};delete story.prepared;assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:ASTRONOMY_SECTOR,x:0,z:-30},story,{version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},null,null]}));
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:0,z:-30}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:ASTRONOMY_SECTOR});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getAstronomyPracticeStatus(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress,telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getAstronomyPracticeStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.16)return;if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>40)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.92,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.13);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(ASTRONOMY_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,astronomyPlan))return false;}return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.4,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<15000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.4&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.z<-28.6&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No legitimate physical route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}
async function interact(id){const q=await read(),a=q.lab.actors.find(x=>x.id===id);assert(a,id);for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const r=await read();samples.push({id,practice:r.lab.practice,angle:r.lab.angle,telemetry:r.telemetry});assert(r.telemetry.activeLights<=3&&r.telemetry.drawCalls<=150&&r.telemetry.estimatedSceneResourceMiB<=105);await p.locator("#dialogClose").tap();return r;}
async function theory(id,final=false){await p.locator("#todayToggle").tap();await p.locator("[data-today-scope=lessons]").tap();await p.locator("#lessonOpen").tap();await openLessonCard(p,"[data-lesson-id='"+id+"']","tap");const l=LESSONS.find(x=>x.id===id);for(const [n,s] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order)await tapLessonAction(p,a);}
 if(!final){assert(await p.locator("[data-physical-requirement=astronomy]").isVisible());await tapLessonAction(p,"astronomy-world-return");}else{assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await p.locator("#lessonDialog .lesson-close").first().tap();}await p.locator("#todayClose").tap();}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 assert.deepEqual((await read()).save.astronomyPractice.steps,[4,5,4,5]);
 for(const [i,order] of [[4,[A.chart,A.check,A.west,A.east,A.return]],[5,[A.chart,A.west,A.east,A.south,A.return]],[6,[A.chart,A.west,A.check,A.east,A.return]],[7,[A.chart,A.west,A.south,A.east,A.return]]]){
  await theory(ASTRONOMY_IDS[i]);const wrong=await interact(A.west);assert.equal(wrong.lab.practice.step,0);
  for(const [j,id] of order.entries()){
   const r=await interact(id);assert.equal(r.lab.practice.step,j+1);
   if(j===0){await p.setViewportSize({width:1920,height:1080});process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,"astronomy-study-"+i);await p.setViewportSize({width:844,height:390});await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.practice.step,1);}
  }
  await theory(ASTRONOMY_IDS[i],true);assert.equal((await read()).save.records[ASTRONOMY_IDS[i]].stage,8);
 }
 const record=(await read()).save;assert.deepEqual(record.astronomyPractice.steps,[4,5,4,5,5,5,5,5]);assert.equal(record.astronomyPractice.mistakes,legacy.astronomyPractice.mistakes+4);assert(ASTRONOMY_IDS.slice(0,8).every(id=>record.records[id].stage===8));
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].lessonProgress.astronomyPractice,record.astronomyPractice);assert(validatePortableJourney(data));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("ASTRONOMY_05_08_REAL_TOUCH_FOUR_CHARTS_LEGACY_RELOAD_EXPORT_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
