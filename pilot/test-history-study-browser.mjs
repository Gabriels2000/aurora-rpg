import {openPresentLesson} from "./teaching-test-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {HISTORY_STUDY_IDS,HISTORY_STUDY,HISTORY_STUDY_SECTOR,HISTORY_STUDY_ACTORS} from "./src/history-study.js";
import {historyStudyStory,historyStudyAccess,historyStudyPlan,historyS1ExamFixture} from "./test-history-study-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-history-study";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
const final=process.env.AURORA_HISTORY_21_28==="1",s2=process.env.AURORA_HISTORY_S2==="1"||final,s1=process.env.AURORA_HISTORY_S1==="1"||s2,more=process.env.AURORA_HISTORY_MORE==="1"||s1,continuation=process.env.AURORA_HISTORY_CONTINUATION==="1"||more;
let seed={version:1,records:{}};
if(continuation){const {applyLessonAction}=await import("./test-lesson-gesture-actions.mjs");for(const id of ["y1_historia_01","y1_historia_02","y1_historia_03","y1_historia_04",...(more?["y1_historia_05","y1_historia_06"]:[]),...(s1?HISTORY_STUDY_IDS.slice(5,final?19:s2?13:9):[])]){const l=LESSONS.find(l=>l.id===id);for(const stage of l.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(seed,id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);seed=r.progress;}}// Simulate an actual pre-extension three-slot save.
 seed.historyStudy.observed=seed.historyStudy.observed.slice(0,final?19:s2?13:s1?9:more?5:3);seed.historyStudy.verified=seed.historyStudy.verified.slice(0,final?19:s2?13:s1?9:more?5:3);
}
const story={...historyStudyStory,academicAccess:historyStudyAccess,lessonProgress:seed,...(s2?{actionDay:114,narrativeProgress:await historyS1ExamFixture(seed)}:{})};delete story.prepared;
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:HISTORY_STUDY_SECTOR});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getHistoryStudyStatus(),save:s.lessonProgress,narrative:s.narrativeProgress?.historyInvestigation??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getHistoryStudyStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.14)return;if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>45)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.90,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.13);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(HISTORY_STUDY_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,historyStudyPlan))return false;}return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.4,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<100000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.4&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No legitimate route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}
async function approach(i){const q=await read(),a=q.lab.actors[i];for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:15000});}
const sample=async(label)=>{const q=await read();samples.push({label,practice:q.lab.practice,telemetry:q.telemetry});assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;};
async function interact(i,answers=[]){await approach(i);await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const msg=await p.locator("#dialogText").innerText();const opening=await sample("mesa-"+i);if(i===0&&opening.lab.index===0&&opening.lab.practice.observed[0]===5){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(150);await premiumCapture(p,"history-source-inspection-dialogue");await p.setViewportSize({width:844,height:390});}for(const answer of answers){const choice=p.locator("[data-history-study-answer='"+answer+"']");assert(await choice.isVisible());await choice.tap();await sample("mesa-D:"+answer);}await p.locator("#dialogClose").tap();return {state:await read(),msg};}
async function photo(label){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);await premiumCapture(p,label+"-classic");await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.keyboard.press("-");await p.keyboard.press("-");const c=await p.locator("#renderCanvas").boundingBox();await p.mouse.move(c.x+c.width*.50,c.y+c.height*.43);await p.mouse.down();await p.mouse.move(c.x+c.width*.50+100,c.y+c.height*.43-85,{steps:8});await p.mouse.up();await p.waitForTimeout(350);await premiumCapture(p,label);await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(200);}
async function theory(id,final=false){
 await openPresentLesson(p,id);assert(await p.locator("[data-lesson-attendance=present]").isVisible());assert.match(await p.locator(".lesson-teacher").innerText(),/Magnus Everhart/);
 const l=LESSONS.find(x=>x.id===id);for(const [n,s] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order)await tapLessonAction(p,a);}
 if(!final){assert(await p.locator("[data-physical-requirement=history-study]").isVisible());await tapLessonAction(p,"history-study-return");}
 else{assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await p.locator("#lessonDialog .lesson-close").first().tap();}
 await waitMovementReady(p);
}

try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();
 for(const [i,id] of HISTORY_STUDY_IDS.entries()){
  if(final?i<19:s2?i<13||i>=19:s1?i<9||i>=13:more?i<5||i>=9:continuation?i<3||i>=5:i>=3)continue;
  await theory(id);const premature=await interact(3);assert.equal(premature.state.lab.practice.step,0);
  for(const source of [2,0,1]){
   const r=await interact(source);assert(r.msg.includes(HISTORY_STUDY[i].cards[source].title));assert(r.state.lab.practice.observed[i]&(1<<source));
   if(i===(final?19:s2?13:s1?9:more?5:continuation?3:0)&&source===2){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.practice.observed[i],4);}
   if(source===0&&(i===0||i===2||i>=3))await photo("history-source-"+(i+1));
   if(i===1&&source===1)await photo("history-written-testimony");
  }
  const duplicate=await interact(0);assert.equal(duplicate.state.lab.practice.step,3);
  const ex=HISTORY_STUDY[i],bad=ex.choices.find(c=>c.id!==ex.correct).id,r=await interact(3,[bad,ex.correct]);assert(r.state.lab.practice.verified[i]);if(i===2||i===4)await photo("history-comparison-desk-offset");
  await theory(id,true);assert.equal((await read()).save.records[id].stage,8);
 }
 const end=await read();assert.deepEqual(end.save.historyStudy.observed,[...Array(final?27:s2?19:s1?13:more?9:continuation?5:3).fill(7),...Array(27-(final?27:s2?19:s1?13:more?9:continuation?5:3)).fill(0)]);assert.deepEqual(end.save.historyStudy.verified,[...Array(final?27:s2?19:s1?13:more?9:continuation?5:3).fill(true),...Array(27-(final?27:s2?19:s1?13:more?9:continuation?5:3)).fill(false)]);assert.equal(end.save.historyStudy.mistakes,final?8:s2?6:more?4:continuation?2:3);assert.deepEqual(end.narrative,start.narrative);assert.deepEqual(end.quick.learned,start.quick.learned);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].lessonProgress.historyStudy,end.save.historyStudy);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("HISTORY_REAL_TOUCH_SOURCE_COMPARISON_FREE_ORDER_ARTIFACTS_WRONG_ANSWER_RELOAD_EXPORT_PASS",{continuation,lessons:final?8:s2?6:more?4:continuation?2:3,samples:samples.length});
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
