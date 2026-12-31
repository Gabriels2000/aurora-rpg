import {revealSemesterGrade} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {HISTORY_S2_SPEC,HISTORY_S2_DOSSIERS} from "./src/year1-history-s2-exam.js";
import {HISTORY_STUDY_IDS} from "./src/history-study.js";
import {historyStudyStory,historyStudyAccess,historyStudyPlan,historyStudyLab,completeHistoryStudyFixture,historyS1ExamFixture} from "./test-history-study-fixture.mjs";
import {LESSONS,applyLessonAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {academicBlocked} from "./src/academic-sectors.js";
import {academicPopulationRoutes} from "./src/school-population.js";
import {calendarAction} from "./src/lote8-calendar.js";

const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/history-s2-semester-exam";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
let lessons=emptyLessonProgress();
for(const id of Array.from({length:28},(_,i)=>"y1_historia_"+String(i+1).padStart(2,"0"))){const l=LESSONS.find(x=>x.id===id);for(const [i,s] of l.stages.entries()){if(i===7&&HISTORY_STUDY_IDS.includes(id))lessons=completeHistoryStudyFixture(lessons,id);for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const q=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(q.ok,q.message);lessons=q.progress;}}}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},sector=HISTORY_S2_SPEC.room,plan=historyStudyPlan;
let story={...historyStudyStory,academicAccess:historyStudyAccess,lessonProgress:lessons,narrativeProgress:await historyS1ExamFixture(lessons)};delete story.prepared;
for(let n=0;n<3000&&(story.actionDay!==212||story.actionBlockIndex!==2);n++){
 const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});
 assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};
}
assert.equal(story.actionDay,212);assert.equal(story.actionBlockIndex,2);
console.log("STRUCTURAL_CHECKPOINT_28_PRIOR_LESSONS_S1_EXAM_CALENDAR_ENGINE_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
const blocked=(x,z)=>academicBlocked(sector,x,z,plan),room=plan.rooms.find(r=>r.id==="biblioteca_central");
const spawn=[room.maxZ-1.3,room.maxZ-2.2,room.z].map(z=>({x:0,z})).find(p=>!blocked(p.x,p.z));assert(spawn);
const position={version:1,room:sector,...spawn};assert(validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]}));
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),page=await ctx.newPage(),errors=[],external=[],samples=[],moves=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,position});
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),population:d.getPopulationStatus(),lab:d.getHistoryStudyStatus(),record:s.narrativeProgress?.semesterHistoryS2Exam??null,story:s,telemetry:d.telemetry()};});
async function ready(){await page.waitForFunction(()=>window.__auroraDebug?.room==="academic-floor-6"&&window.__auroraDebug?.getHistoryStudyStatus?.()&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000});await waitMovementReady(page);}
async function close(){if(await page.locator("#dialogClose").isVisible())await page.locator("#dialogClose").tap();await waitMovementReady(page);}
async function walk(x,z){
 await waitMovementReady(page);const cdp=await ctx.newCDPSession(page),box=await page.locator("#touch").boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 let best=Infinity,stalled=0,prev=await read();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{for(let i=0;i<1200;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<.19){moves.push({x:q.x,z:q.z,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("route stuck "+JSON.stringify({x,z,q:[q.x,q.z]}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.92,Math.max(.28,n*.88+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prev.x,next.z-prev.z)<=.31*Math.max(1,next.frame-prev.frame)+.10);prev=next;}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
function clear(a,b){const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.12));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;}
function path(a,b){if(clear(a,b))return [b];const step=.5,cell=q=>[Math.round(q.x/step),Math.round(q.z/step)],point=q=>({x:q[0]*step,z:q[1]*step}),key=q=>q.join(","),origin=cell(a);
 const candidates=[];for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const q=[origin[0]+dx,origin[1]+dz];if(clear(a,point(q)))candidates.push(q);}
 candidates.sort((p,q)=>Math.hypot(p[0]-origin[0],p[1]-origin[1])-Math.hypot(q[0]-origin[0],q[1]-origin[1]));
 const start=candidates[0];assert(start,"cannot enter grid from legal player coordinate");const queue=[start],prior=new Map([[key(start),null]]);let goal;
 for(let i=0;i<queue.length&&i<26000;i++){const q=queue[i],p=point(q);if(Math.hypot(p.x-b.x,p.z-b.z)<1.2&&clear(p,b)){goal=q;break;}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const next=[q[0]+dx,q[1]+dz],k=key(next);if(!prior.has(k)&&clear(p,point(next))){prior.set(k,q);queue.push(next);}}}
 assert(goal,"No physical route");const pts=[];for(let q=goal;q;q=prior.get(key(q)))pts.push(point(q));pts.reverse();pts.push(b);const compact=[];let prev=a;while(pts.length){let j=pts.length-1;while(j>0&&!clear(prev,pts[j]))j--;prev=pts[j];compact.push(prev);pts.splice(0,j+1);}return compact;
}
async function go(x,z){const a=await read();for(const b of path(a,{x,z}))await walk(b.x,b.z);}
async function teacher(){
 // Visible population is deliberately culled beyond 18m. The new enlarged
 // library's record desk is ~39m from the real professor: walk to his
 // canonical scheduled teaching anchor before asserting live visibility.
 const site=academicPopulationRoutes(plan,blocked).find(r=>r.preferredId==="faculty-magnus-everhart"&&r.roomId==="biblioteca_central"&&r.teachingSubject==="História da Magia");assert(site?.idle,"missing canonical teaching site");
 const start=await read();if(!start.population.active.some(x=>x.id==="faculty-magnus-everhart")){
  assert(Math.hypot(start.x-site.idle.x,start.z-site.idle.z)>18,"teacher unexpectedly missing within cull radius");
  const targets=Array.from({length:8},(_,k)=>({x:site.idle.x+Math.cos(k*Math.PI/4)*1.1,z:site.idle.z+Math.sin(k*Math.PI/4)*1.1})).filter(t=>!blocked(t.x,t.z)).sort((a,b)=>Math.hypot(start.x-a.x,start.z-a.z)-Math.hypot(start.x-b.x,start.z-b.z));assert(targets.length);
  await go(targets[0].x,targets[0].z);await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus().active.some(x=>x.id==="faculty-magnus-everhart"),null,{timeout:15000});console.log("HISTORY_TEACHER_PHYSICAL_RETURN_FROM_CULL",JSON.stringify({from:[start.x,start.z],to:targets[0]}));
 }
 for(let i=0;i<15;i++){const q=await read(),g=q.population.active.find(x=>x.id==="faculty-magnus-everhart");assert(g&&g.roomId==="biblioteca_central"&&g.subject==="História da Magia");
  // The professor's scheduled motion can make the prompt only briefly
  // appear at the outside edge (observed 1.77m after the first exam).
  // Approach the live actor closer and tap only while prompt is visible.
  if(q.actor==="school-citizen-faculty-magnus-everhart"&&Math.hypot(q.x-g.x,q.z-g.z)<1.3){
   const prompt=page.locator("#touchInteract");
   if(await prompt.isVisible()){
    try{await prompt.tap({timeout:2000});}catch(error){if(await page.locator("#dialogText").isVisible())throw error;continue;}
    await page.waitForFunction(()=>window.__auroraDebug.dialogOpen,null,{timeout:10000});
    await page.locator("#semesterMagicExam").waitFor({state:"visible",timeout:10000});
    return;
   }
  }
  const candidates=Array.from({length:16},(_,k)=>({x:g.x+Math.cos(k*Math.PI/4)*(.85+.18*Math.floor(k/8)),z:g.z+Math.sin(k*Math.PI/4)*(.85+.18*Math.floor(k/8))})).filter(x=>!blocked(x.x,x.z)).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z));
  assert(candidates.length);const target=candidates[i%candidates.length];await go(target.x,target.z);
 }
 throw Error("physical Magnus approach failed");
}
async function desk(i){const a=historyStudyLab.actors[i];await go(a.x,a.z);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:15000});
 const before=await page.evaluate(()=>{const d=window.__auroraDebug,b=document.getElementById("touchInteract"),r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);window.__historyTapAudit=[]; const capture=e=>window.__historyTapAudit.push({type:e.type,target:e.target?.id,paused:d.paused,dialogOpen:d.dialogOpen,actor:d.getNearbyActor(),defaultPrevented:e.defaultPrevented});for(const key of ["pointerdown","pointerup","touchstart","touchend","click"])document.addEventListener(key,capture,{capture:true,once:true});return {actor:d.getNearbyActor(),paused:d.paused,dialogOpen:d.dialogOpen,todayHidden:document.getElementById("todayPanel")?.hidden,technicalOpen:document.getElementById("technicalHud")?.open,visibleDialog:!!document.querySelector("dialog[open]"),hit:hit?.id,buttonDisabled:b.disabled,buttonText:b.textContent,rect:[r.x,r.y,r.width,r.height]};});
 await page.locator("#touchInteract").tap();try{await page.locator("#dialogText").waitFor({state:"visible"});}catch(error){const after=await page.evaluate(()=>({events:window.__historyTapAudit,actor:window.__auroraDebug.getNearbyActor(),paused:window.__auroraDebug.paused,dialogOpen:window.__auroraDebug.dialogOpen,text:document.getElementById("dialogText")?.textContent,vis:getComputedStyle(document.getElementById("dialogText")).display}));console.error("HISTORY_TAP_INTERACTION_FAILURE",JSON.stringify({expected:a.id,before,after}));await page.screenshot({path:out+"/tap-failure.png"});throw error;}}

async function sample(label){const s=await read();const t=s.telemetry;assert(t.activeLights<=3&&t.drawCalls<=150&&t.estimatedSceneResourceMiB<=105);samples.push({label,record:s.record,telemetry:t});return s;}
async function shot(name){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,name);await page.setViewportSize({width:844,height:390});}
async function theory(recovery=false){await teacher();await page.locator("[data-semester-history-s2-exam-action="+(recovery?"recover":"start")+"]").tap();
 for(const [i,q] of HISTORY_S2_SPEC.questions.entries()){await page.waitForFunction(text=>document.querySelector("#semesterMagicExam")?.textContent.includes(text),q.prompt);if(i===0&&!recovery)await shot("history-exam-theory");const ans=!recovery&&i===2?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await page.locator("[data-semester-history-s2-exam-action=answer]").filter({hasText:ans.label}).tap();await sample("theory-"+i);}
 await close();}
async function practical(recovery=false){
 for(const [i,d] of HISTORY_S2_DOSSIERS.entries()){
   await desk(3);assert.match(await page.locator("#dialogText").innerText(),/Consulte presencialmente/);await close();
   for(const j of [2,0,1]){await desk(j);assert((await page.locator("#dialogText").innerText()).includes(d.cards[j].title));const source=await sample("source-"+i+"-"+j);assert.equal(source.lab.exam.semester,2);
     if(j===0&&!recovery)await shot("history-exam-dossier-"+(i+1));
     await close();if(i===0&&j===2&&!recovery){await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).record.observed,4);}
   }
   await desk(3);assert((await page.locator("#dialogText").innerText()).includes(d.question));await page.locator("[data-history-s2-exam-practice-answer="+(!recovery&&i===1?d.options.find(o=>o.id!==d.correct).id:d.correct)+"]").tap();
   assert.equal((await sample("comparison-"+i)).record.cases.length,i+1);await close();
 }
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await read()).record);
 await theory();await practical();
 await teacher();await page.locator("[data-semester-history-s2-exam-action=submit]").tap();assert.match(await page.locator("#semesterMagicExam").innerText(),/70\/100/);await shot("history-exam-grade");await close();
 if(process.env.AURORA_HISTORY_S2_SKIP_RECOVERY!=="1"){await theory(true);await practical(true);await teacher();await page.locator("[data-semester-history-s2-exam-action=submit]").tap();assert.match(await page.locator("#semesterMagicExam").innerText(),/100\/100/);await close();}
 const final=await sample("graded");assert(final.record.submitted);assert.deepEqual(final.story.lessonProgress,lessons);assert.deepEqual(final.story.narrativeProgress.semesterHistoryExam,story.narrativeProgress.semesterHistoryExam);
 await page.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await read()).record,final.record);
 await page.locator("#compass").tap();assert((await revealSemesterGrade(page,"História da Magia · 2º semestre")).includes("História da Magia · 2º semestre"));await page.locator("#bookClose").tap();
 await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const packet=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(packet.records[1].narrativeProgress.semesterHistoryS2Exam,final.record);assert(validatePortableJourney(packet));assert.deepEqual(packet.records[1].narrativeProgress.semesterHistoryExam,story.narrativeProgress.semesterHistoryExam);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("HISTORY_S2_SEMESTER_EXAM_REAL_TEACHER_WALK_SOURCE_DOSSIERS_RELOAD_GRADE_EXPORT_PASS",JSON.stringify({moves:moves.length,samples:samples.length}));
}finally{await writeFile(out+"/report.json",JSON.stringify({moves,samples,errors,external,last:await read().catch(()=>null)},null,2));await browser.close();}
