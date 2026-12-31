import {completeRhythmS1Fixture} from "./test-rhythm-s1-fixture.mjs";
import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {VISUAL_RHYTHM_IDS,VISUAL_RHYTHM_SECTOR,RHYTHM_ACTORS} from "./src/visual-rhythm-practice.js";
import {visualRhythmStory,visualRhythmAccess,visualRhythmPlan} from "./test-visual-rhythm-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-rhythm-s2-semester-exam";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
const {applyLessonAction}=await import("./test-lesson-gesture-actions.mjs");let seed={version:1,records:{}};
for(const id of VISUAL_RHYTHM_IDS.slice(0,28)){const l=LESSONS.find(x=>x.id===id);for(const stage of l.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(seed,id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);seed=r.progress;}}
let story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:seed};delete story.prepared;
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
import {calendarAction} from "./src/lote8-calendar.js";
for(let step=0;step<3000&&!(story.actionDay===213&&story.actionBlockIndex===6);step++){const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?'rest':'next-period',expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:'residence-aurora',actor:'residence-rest'});assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};}
assert.equal(story.actionDay,213);
assert.equal(story.actionBlockIndex,6);
story.narrativeProgress={version:1,guardian:{accepted:false,reported:false},semesterRhythmExam:completeRhythmS1Fixture(story,wallet)};
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:VISUAL_RHYTHM_SECTOR});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getVisualRhythmStatus(),save:s.lessonProgress,s1:s.narrativeProgress?.semesterRhythmExam,exam:s.narrativeProgress?.semesterRhythmS2Exam,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getVisualRhythmStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<45000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.12)return;if(dist<best-.012){best=dist;stalled=0;}else if(++stalled>45)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.90,Math.max(.20,dist*.66+.23));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout "+JSON.stringify({x,z,best,stalled,player:await read()}));}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(VISUAL_RHYTHM_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,visualRhythmPlan))return false;}return true;};
function route(a,b){if(clear(a,b))return [b];const cell=.35,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<12000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.0&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.x>-20.1&&v.x<-4.2&&v.z>-14.9&&v.z<-2.4&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No physical route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;}
async function approach(key){const q=await read(),a=q.lab.actors.find(a=>a.id===RHYTHM_ACTORS[key]);assert(a,key);for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:15000});}
const sample=async(label)=>{const q=await read();samples.push({label,practice:q.lab.practice,telemetry:q.telemetry});assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;};
async function act(key){await approach(key);await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const r=await sample(key);await p.locator("#dialogClose").tap();return r;}
async function photo(label){await approach("pause");await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);await premiumCapture(p,label+"-classic");await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.keyboard.press("-");await p.keyboard.press("-");const c=await p.locator("#renderCanvas").boundingBox();await p.mouse.move(c.x+c.width*.50,c.y+c.height*.43);await p.mouse.down();await p.mouse.move(c.x+c.width*.50+100,c.y+c.height*.43-85,{steps:8});await p.mouse.up();await p.waitForTimeout(350);await premiumCapture(p,label);await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(200);}
async function teacher(){
 const t=await p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active.find(a=>a.name==="Lucien Bellamy"));
 assert.equal(t?.roomId,"atelie_de_runas_e_artes");
 for(const point of route(await read(),{x:-12.25,z:-10.8}))await walk(point.x,point.z);
 await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()==="school-citizen-"+id,t.id,{timeout:15000});
 await p.locator("#touchInteract").tap();
}
const press=async(type,label=null)=>{let b=p.locator("[data-semester-rhythm-s2-exam-action='"+type+"']");if(label)b=b.filter({hasText:label});assert.equal(await b.count(),1);await b.tap();};
const answers=["○ ○○ — ◇ ○ ○○","— ◇ ○○ ○","Registrar a pausa na quarta casa antes de avançar","○○ ◇ ○ — ◇"];
const paths=[["diamond","double","diamond","circle","pause","circle"],["pause","circle","double","diamond","pause","circle"],["diamond","pause","double","circle","diamond","pause"]];
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const prior=await read();
 await teacher();await press("start");
 for(const answer of answers)await press("answer",answer);
 assert.equal((await read()).exam.answers.length,4);await p.locator("#dialogClose").tap();await waitMovementReady(p);
 for(const [i,path] of paths.entries()){
  await act("panel");
  if(i===0){const wrong=await act("circle");assert.equal(wrong.exam.current.mistakes,1);assert.equal(wrong.exam.current.tokens.length,0);}
  for(const symbol of path){const r=await act(symbol);assert.equal(r.exam.cases.length,i);}
  if(i===2)await photo("rhythm-semester-third-pauta");
  const done=await act("panel");assert.equal(done.exam.cases.length,i+1);
  if(i===0){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).exam.cases.length,1);}
 }
 await teacher();await press("submit");const final=await read();
 assert.equal(final.exam.submitted,true);assert.deepEqual(final.s1,prior.s1);assert.deepEqual(final.save,prior.save);assert.deepEqual(final.quick.learned,prior.quick.learned);
 assert((await p.locator("#semesterMagicExam").innerText()).includes("98/100"));
 await p.locator("#dialogClose").tap();await p.locator("#journeyButton").tap();
 const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);
 const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].narrativeProgress.semesterRhythmS2Exam,final.exam);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("RHYTHM_S2_REAL_BELLAMY_3_PHYSICAL_PAUTAS_98_GRADE_RELOAD_EXPORT_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
