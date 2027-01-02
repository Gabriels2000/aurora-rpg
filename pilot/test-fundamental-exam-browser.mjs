// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {applyPracticeAction,emptyNarrativeProgress,narrativeFacts} from "./src/narrative-engine.js";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {earnedPracticeReceipt,playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
import {MAGIC_S1_SPEC} from "./src/year1-semester-exams.js";
import {waitMovementReady} from "./movement-ready.mjs";

import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-fundamental-exam";
await mkdir(out,{recursive:true});
const wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
story.academicAccess=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
for(const id of MAGIC_S1_SPEC.scope){const l=LESSONS.find(l=>l.id===id);for(const st of l.stages)for(const a of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=fixtureAction(story.lessonProgress,id,{type:st.type==="dialogue"?"continue":"select",id:a});assert(r.ok);story.lessonProgress=r.progress;}}
for(const st of PRACTICE_STATIONS.slice(0,7)){const r=applyPracticeAction(story.narrativeProgress,narrativeFacts(story,wallet),{type:"cast",actor:st.id,room:"academic-floor-4",spell:st.spell,challengeReceipt:earnedPracticeReceipt(st.spell)});assert(r.changed);story.narrativeProgress=r.progress;}
// Explicit prior-calendar test fixture through the real calendar transitions.
while(story.actionDay<101||story.actionBlockIndex<2){
 const action=story.actionBlockIndex===11?{type:"rest",ownBed:true,room:"residence-aurora",actor:"residence-rest"}:{type:"next-period"};
 const r=calendarAction(story,wallet,{...action,expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex});assert(r.changed,r.message);
 const {actionDay,actionBlockIndex,actionMinute,calendarProgress}=r;story={...story,actionDay,actionBlockIndex,actionMinute,calendarProgress};
}
const position={version:1,room:"academic-floor-4",x:-12.15,z:-8.6},f={story,wallet,position};
assert(validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]}));
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="academic-floor-4")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function walk(x,z,tolerance=.26,ground=true){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
 let prior=await read(),start=prior,best=Infinity,stalled=0;
 const begun=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begun<150000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({start,end:q,target:[x,z]});return;}
  if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>100)throw Error("stall "+JSON.stringify({q,x,z}));
  const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
  await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
  const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);if(ground)assert(Math.abs(next.y)<.1);prior=next;
 }throw Error("time route "+JSON.stringify({x,z,position:await read()}));}
 finally{await send("touchEnd",[]);}
}
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};

const shot=async id=>{await p.setViewportSize({width:1920,height:1080});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,id);await p.setViewportSize({width:390,height:844});};
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const people=()=>p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active);
 async function approach(personId){for(let k=0;k<8;k++){let candidate=await p.evaluate(({id,k})=>{const d=window.__auroraDebug,a=d.getPopulationStatus().active.find(p=>p.id===id&&!p.seated),p=d.player.position;if(!a)return null;const pts=Array.from({length:16},(_,i)=>{const t=i*Math.PI/8;return {x:a.x+Math.cos(t)*1.04,z:a.z+Math.sin(t)*1.04,i};}).filter(q=>!d.getAcademicProbe(q.x,q.z).blocked&&Math.hypot(q.x-a.x,q.z-a.z)<1.55&&!d.getPopulationStatus().active.some(b=>b.id!==id&&Math.hypot(q.x-b.x,q.z-b.z)<.75));pts.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));return pts.length?{target:pts[k%pts.length],a}:null;},{id:personId,k});if(!candidate)throw Error("person unavailable "+personId);if((await read()).actor==="school-citizen-"+personId)return;await walk(candidate.target.x,candidate.target.z,.16);try{await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()==="school-citizen-"+id,personId,{timeout:1800});return;}catch{}}
 throw Error("could not approach "+personId+" "+JSON.stringify(await read()));}
 const act=async id=>{const personId=id.replace("school-citizen-","");for(let i=0;i<8;i++){if(await p.locator("#dialogClose").isVisible())await close();else if(await p.evaluate(()=>!!document.querySelector("dialog[open]")))await p.keyboard.press("Escape");await waitMovementReady(p);await approach(personId);await p.locator("#renderCanvas").focus();if((await read()).actor!==id)continue;await p.keyboard.press("e");await p.waitForTimeout(120);const d=await p.evaluate(()=>({engaged:window.__auroraDebug.getPopulationStatus().engaged,open:window.__auroraDebug.dialogOpen,text:document.querySelector("#dialogText")?.textContent,actor:window.__auroraDebug.getNearbyActor(),yearOptions:document.querySelectorAll("[data-year-encounter]").length,socialOptions:document.querySelectorAll("[data-social-answer]").length}));console.log("ACTUAL_INTERACT",id,JSON.stringify(d));if(d.engaged===personId&&d.open)return;}throw Error("could not engage "+id);};

 const plan=async()=>academicPlan("academic-floor-4",academicStateFromSave(await save(),f.wallet));
 async function routeTo(x,z){
  const P=await plan(),a=await read(),b={x,z},cell=.38,blocked=(x,z)=>academicBlocked(P.id,x,z,P),clear=(a,b)=>{const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.12);for(let i=0;i<=n;i++){const t=i/(n||1);if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;},snap=p=>({x:Math.round(p.x/cell)*cell,z:Math.round(p.z/cell)*cell}),key=p=>p.x.toFixed(2)+":"+p.z.toFixed(2);
  if(clear(a,b)){await walk(b.x,b.z,.16);return;}
  const start=snap(a),queue=[start],previous=new Map([[key(start),null]]);let goal=null;
  for(let i=0;i<queue.length&&queue.length<22000;i++){const q=queue[i];if(Math.hypot(q.x-b.x,q.z-b.z)<2&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!previous.has(key(v))&&clear(q,v)){previous.set(key(v),q);queue.push(v);}}}
  assert(goal,"No physical route to "+JSON.stringify(b));const path=[b];for(let q=goal;q;q=previous.get(key(q)))path.unshift(q);let q=a;while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];await walk(q.x,q.z,.16);path.splice(0,i+1);}
 }
 async function teacher(){await routeTo(-12.15,-8.6);const t=(await people()).find(a=>a.kind==="teacher"&&a.name==="Celestine Arvand");assert(t,JSON.stringify(await people()));await act("school-citizen-"+t.id);}
 async function practice(spell){const st=PRACTICE_STATIONS.find(s=>s.spell===spell);await routeTo(st.approachX,st.z);
  await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,st.id,{timeout:20000});
  await p.locator("#touchInteract").tap();await playPracticeChallenge(p,spell,{touch:true});
  await p.locator("#dialogClose").waitFor({state:"visible",timeout:15000});await close();
 }
 assert(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(0,-50.6).blocked));await teacher();await p.locator("#fundamentalAdmissionAction").tap();assert((await save()).narrativeProgress.fundamentalAdmission.invited);await close();
 for(const id of ["ventus","motus","aqua"])await practice(id);
 assert.deepEqual((await save()).narrativeProgress.fundamentalAdmission.proofs,["ventus","motus","aqua"]);assert(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(0,-50.6).blocked));await teacher();await p.locator("#fundamentalAdmissionAction").tap();await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.fundamentalAdmission.approved,null,{timeout:15000});await close();
 await routeTo(0,-50.6);assert(!(await p.evaluate(()=>window.__auroraDebug.getAcademicProbe(0,-50.6).blocked)));await shot("fundamental-authorized-entry");await p.reload({waitUntil:"domcontentloaded"});await ready();assert((await save()).narrativeProgress.fundamentalAdmission.approved);assert((await read()).z<-45);steps.push("fundamental-admitted-real-route");
 await teacher();await p.locator('[data-semester-exam-action="start"]').tap();
 for(const [i,q] of MAGIC_S1_SPEC.questions.entries()){
  const answer=q.options.find(o=>i===2?o.id!==q.correct:o.id===q.correct);await p.locator('[data-semester-exam-action="answer"]').filter({hasText:answer.label}).tap();
  await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.semesterMagicExam.answers.length===n,i+1,{timeout:15000});
 }
 await close();for(const spell of MAGIC_S1_SPEC.skills)await practice(spell);assert.equal((await save()).narrativeProgress.semesterMagicExam.proofs.length,3);
 await teacher();await p.locator('[data-semester-exam-action="submit"]').tap();assert((await save()).narrativeProgress.semesterMagicExam.submitted);
 assert((await p.locator("#semesterMagicExam").innerText()).includes("90/100"));await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();await teacher();assert((await p.locator("#semesterMagicExam").innerText()).includes("90/100"));await close();
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert(exported.records[1].narrativeProgress.semesterMagicExam.submitted);assert(exported.records[1].narrativeProgress.fundamentalAdmission.approved);steps.push("semester-graded-90");
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("FUNDAMENTAL_ADMISSION_REAL_ENTRY_AND_MAGIA_S1_ACTUAL_90_GRADE_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,steps,tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
