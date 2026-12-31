// Run against real Vite Preview; no debug mutation or teleport after startup.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {LESSONS,applyLessonAction,isValidLessonProgress} from "./src/lesson-engine.js";
import {astronomyStory,astronomyAccess,completeAstronomyFixture} from "./test-astronomy-fixture.mjs";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {navigationActors,NAVIGATION_SECTOR} from "./src/elective-navigation.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const plan=academicPlan(NAVIGATION_SECTOR,academicStateFor(astronomyAccess,astronomyStory)),actors=navigationActors(plan);
let lessonProgress={version:1,records:{}};
const id="y1_astronomia_01",lesson=LESSONS.find(l=>l.id===id);
for(const [i,stage] of lesson.stages.entries()){
 if(i===7)lessonProgress=completeAstronomyFixture(lessonProgress,id);
 for(const choice of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(lessonProgress,id,{type:stage.type==="dialogue"?"continue":"select",id:choice});assert(r.ok,r.message);lessonProgress=r.progress;}
}
assert(isValidLessonProgress(lessonProgress)&&lessonProgress.records[id].stage===8);
const story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress};delete story.prepared;
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
await p.addInitScript(({story,sector,a})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:a.x,z:a.z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:NAVIGATION_SECTOR,a:actors[0]});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.16)return;if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>40)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.92,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.13);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(NAVIGATION_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,plan))return false;}return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.4,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<15000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.4&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No legitimate physical route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}

async function encounter(a){const q=await read();for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:10000});await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();await encounter(actors[0]);await p.locator("[data-navigation-choice=west]").tap();assert.equal((await read()).story.narrativeProgress?.navigationWorkshop,undefined);
 await p.locator("[data-navigation-choice=east]").tap();assert.equal((await read()).story.narrativeProgress.navigationWorkshop.steps,1);await p.locator("#dialogClose").tap();
 await encounter(actors[1]);await p.locator("[data-navigation-choice=stairs]").tap();const after=await read();assert.equal(after.story.narrativeProgress.navigationWorkshop.steps,2);assert.deepEqual(after.story.lessonProgress,lessonProgress);assert.deepEqual(after.story.academicAccess,astronomyAccess);assert(after.telemetry.activeLights<=3&&after.telemetry.drawCalls<=150&&after.telemetry.estimatedSceneResourceMiB<=105);await p.locator("#dialogClose").tap();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).story.narrativeProgress.navigationWorkshop.steps,2);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.equal(data.records[1].narrativeProgress.navigationWorkshop.steps,2);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ELECTIVE_NAVIGATION_REAL_TOUCH_RETURN_RELOAD_EXPORT_PASS");
}finally{await browser.close();}
