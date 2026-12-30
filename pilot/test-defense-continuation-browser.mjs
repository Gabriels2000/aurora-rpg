// Real browser route for Defesa 02 and 03. The only initial completed
// prerequisite is Defesa 01, earned by the unit-level physical fixture.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {defensePracticeLayout,DEFENSE_LESSON_ID,DEFENSE_SECTOR} from "./src/defense-practice.js";
import {defenseContinuationLayout,DEFENSE_IDENTIFY,DEFENSE_STANCE} from "./src/defense-continuation.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-defense-02-03";
await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
let progress=emptyLessonProgress();for(const stage of LESSONS.find(l=>l.id===DEFENSE_LESSON_ID).stages)for(const id of stage.type==="dialogue"?["continue"]:[stage.correct]){const r=fixtureAction(progress,DEFENSE_LESSON_ID,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
const original=structuredClone(progress.defensePractice),story={...base,academicAccess:access,lessonProgress:progress};
const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave(story,wallet)),layout=defenseContinuationLayout(defensePracticeLayout(plan),(x,z)=>academicBlocked(plan.id,x,z,plan));assert(layout);
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:"academic-floor-3",x:-12.15,z:-8.6}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getDefensePracticeStatus(),hp:window.__auroraPlayerVitals.get(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-3"&&d.getDefensePracticeStatus();},undefined,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
async function walk(x,z,tol=.23){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<310;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<=tol){moves.push({start,to:q,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.15);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function center(){const q=await read();if(Math.abs(q.z+8.6)>.25)await walk(q.x,-8.6);if(Math.abs(q.x+12.15)>.25)await walk(-12.15,-8.6);}
async function reach(actor){await center();if(Math.abs(actor.x+12.15)>.25)await walk(actor.x,-8.6);await walk(actor.x,actor.z);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor.id,{timeout:30000});}
const interact=()=>page.locator("#touchInteract").tap(),close=()=>page.locator("#dialogClose").tap(),tap=id=>tapLessonAction(page,id);
async function openNext(id){await center();await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-sala_de_defesa",undefined,{timeout:30000});await interact();await page.locator("#lessonDialog[open]").waitFor({state:"visible"});}
async function theory(id){await openNext(id);for(let i=0;i<3;i++)await tap("continue");const l=LESSONS.find(x=>x.id===id);
 await tap(l.stages[3].correct);assert.equal((await saved()).lessonProgress.records[id].stage,3);await page.locator("[data-lesson-action='defense-continuation-go-world']").tap();await waitMovementReady(page);}
async function finish(id){await openNext(id);const l=LESSONS.find(x=>x.id===id);for(let i=3;i<8;i++)await tap(l.stages[i].type==="dialogue"?"continue":l.stages[i].correct);assert.equal((await saved()).lessonProgress.records[id].stage,8);
 await page.locator("#lessonDialog header button").tap();await waitMovementReady(page);}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await theory(DEFENSE_IDENTIFY);
 for(const [i,answer] of ["source","manifestation","effect"].entries()){const actor=layout.identify[i];await reach(actor);await interact();
  if(i===0){await page.locator("[data-defense-classify='effect']").tap();assert.equal((await saved()).lessonProgress.defenseContinuation.identify,0);assert.equal((await snap()).hp.hp,100);}
  await page.locator("[data-defense-classify='"+answer+"']").tap();await page.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.identify===n,i+1);
  if(i===1){await page.screenshot({path:out+"/01-identificacao.png"});captures.push({name:"identificacao",...await snap()});}
  await close();
 }
 await finish(DEFENSE_IDENTIFY);await theory(DEFENSE_STANCE);
 for(const [i,actor] of layout.marks.entries()){assert.equal((await snap()).apparatus.markVisible,true);await reach(actor);if(i===0){await page.screenshot({path:out+"/02-marca-fisica.png"});captures.push({name:"marca",...await snap()});}
  await interact();await page.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.stance===n,i+1);await close();
  if(i===1){await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).lessonProgress.defenseContinuation.stance,2);assert.equal((await snap()).apparatus.markVisible,true);}
 }
 await finish(DEFENSE_STANCE);const final=await saved();assert.deepEqual(final.lessonProgress.defensePractice,original);assert.deepEqual(final.lessonProgress.defenseContinuation,{version:1,identify:3,stance:3,mistakes:1});
 assert.equal((await snap()).hp.hp,100);assert(!(await snap()).apparatus.markVisible);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DEFENSE_02_03_REAL_TOUCH_ROOM_OBSERVATION_RELOAD_NO_HP_OR_SPELL_GRANT_PASS",JSON.stringify({moves:moves.length,record:final.lessonProgress.defenseContinuation}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
