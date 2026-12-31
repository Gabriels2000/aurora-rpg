import assert from "node:assert/strict";
import {chromium,webkit,devices} from "playwright";
import {visualRhythmStory,visualRhythmAccess} from "./test-visual-rhythm-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {waitMovementReady} from "./movement-ready.mjs";
let story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:{version:1,records:{}}};
delete story.prepared;
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
for(let step=0;step<120&&!(story.actionDay===10&&story.actionBlockIndex===6);step++){const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?'rest':'next-period',expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:'residence-aurora',actor:'residence-rest'});assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};}
assert.equal(story.actionDay,10);assert.equal(story.actionBlockIndex,6);
const apple=process.env.AURORA_LESSON_ENGINE==="webkit";
const b=apple?await webkit.launch():await chromium.launch({executablePath:process.env.AURORA_CHROMIUM_PATH,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
 const p=await b.newPage({...devices[apple?"iPhone 13":"Pixel 5"],viewport:{width:844,height:390},deviceScaleFactor:1});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
 await p.addInitScript(({story,wallet})=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-7",x:-12.25,z:-10.8}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));
 },{story,wallet});
 await p.goto(process.env.AURORA_PREVIEW_URL,{waitUntil:"domcontentloaded"});
 const pose=()=>p.evaluate(()=>window.__auroraDebug.residencePose);
 const position=()=>p.evaluate(()=>{const {x,z}=window.__auroraDebug.player.position;return [x,z];});
 for(let i=0;i<2;i++){
  if(i)await p.reload({waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>window.__auroraDebug?.residencePose&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});
  await waitMovementReady(p);
  const before=await position();
  await p.locator("#touchInteract").tap();
  const button=p.locator("#scheduledLessonStart");
  assert.equal(await button.getAttribute("data-lesson-id"),"y1_musica_arcana_01");
  await button.tap();await p.locator("[data-lesson-attendance=present]").waitFor();
  const seated=await pose();
  assert.equal(seated.active.kind,"sit");
  assert(Math.hypot(seated.pelvis.x-seated.active.x,seated.pelvis.z-seated.active.z)<.03);
  assert(Math.abs(seated.pelvis.y-seated.active.y-.12)<.03);
  assert.deepEqual(await position(),before);
  console.log("BELLAMY_SEATED",seated.pelvis);
  await p.locator("#lessonDialog .lesson-close").first().tap();
  await waitMovementReady(p);assert.equal((await pose()).active,null);
  assert.deepEqual(await position(),before);
  assert(!(await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records.y1_musica_arcana_01?.stage)));
 }
 const [x,z]=await position();
 await p.keyboard.down("ArrowDown");
 try{await p.waitForFunction(([x,z])=>{const a=window.__auroraDebug.player.position;return Math.hypot(a.x-x,a.z-z)>.25;},[x,z]);}finally{await p.keyboard.up("ArrowDown");}
 assert.deepEqual(errors,[]);
 console.log("ATELIER_SEAT_LEAVE_RELOAD_KEYBOARD_PASS",apple?"WebKit":"Chromium Android emulation",await position());
}finally{await b.close();}
