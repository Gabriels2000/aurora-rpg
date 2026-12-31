import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as step} from "./test-lesson-gesture-actions.mjs";
import {trailFixture} from "./trail-fixture.mjs";
import {narrativeFacts} from "./src/narrative-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {FORBIDDEN_GHOST,forbiddenAction,FORBIDDEN_SECTOR} from "./src/forbidden-library.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const target=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",baseline=process.env.AURORA_BASELINE_URL,out=process.env.AURORA_CAPTURE_DIR||"/tmp/forbidden-materials";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const fixture=trailFixture(),story=structuredClone(fixture.story),wallet=fixture.wallet;
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=14))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=step(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
const facts=narrativeFacts(story,wallet),initial=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(story,wallet)),north=initial.rooms.find(r=>r.id==="biblioteca_central").minZ;
const actor={id:FORBIDDEN_GHOST,x:0,z:north+2};let result=forbiddenAction(undefined,facts,{actor,room:initial.id,type:"accept",position:{x:0,y:0,z:north+2},blocked:(x,z)=>academicBlocked(initial.id,x,z,initial)});assert(result.changed);
story.narrativeProgress={...story.narrativeProgress,forbiddenLibrary:result.record};
const plan=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(story,wallet)),f=plan.forbidden,blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
result=forbiddenAction(result.record,facts,{actor:f.anchors.lamp,room:plan.id,type:"lumen",position:{...f.anchors.lamp,y:f.height},layout:f,blocked});assert(result.changed);story.narrativeProgress={...story.narrativeProgress,forbiddenLibrary:result.record};
// The comparison deliberately begins at exact, legal saved positions on
// both storeys (not teleport). The older full browser gate independently
// verifies the ghost, physical staircase and quest; this gate proves material
// and candle composition and movement in equal views.
const samples=[],errors=[],external=[],captures=[];
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
try{
 for(const [variant,url] of [...(baseline?[["baseline",baseline]]:[]),["candidate",target]])for(const [label,x,z,h] of [["lower",0,north-43,f.height],["upper",25.25,north-45.9,f.upperHeight]]){
  const position={version:1,room:FORBIDDEN_SECTOR,x,z};assert(!blocked(x,z)&&validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]}));
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage();
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
  await p.addInitScript(({position,story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{position,story,wallet});
  await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>window.__auroraDebug?.room==="academic-floor-6"&&window.__auroraDebug?.getForbiddenLibrary()?.layout&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000});await waitMovementReady(p);
  await p.waitForFunction(y=>Math.abs(window.__auroraDebug.player.position.y-y)<.14,h,{timeout:10000});
  const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,q=d.player.position,c=d.camera,ff=c.target.subtract(c.position);ff.y=0;ff.normalize();return {x:q.x,y:q.y,z:q.z,frame:d.frameCount,fx:ff.x,fz:ff.z,materials:s.materials.filter(m=>m.name.startsWith("forbidden-")&&m.diffuseTexture?.name.startsWith("forbidden-original-")).map(m=>[m.name,m.diffuseTexture.name]),telemetry:d.telemetry(),flight:d.getForbiddenLibrary().flying.count,build:document.querySelector("#buildCommit")?.textContent};});
  const current=await read();assert(current.flight===7);assert(current.telemetry.drawCalls<=150&&current.telemetry.activeLights<=3&&current.telemetry.estimatedSceneResourceMiB<=105);
  if(variant==="candidate")assert(current.materials.length>=5,"candidate materials absent");else assert.equal(current.materials.length,0);
  await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,variant+"-"+label+"-classic");captures.push(variant+"-"+label+"-classic");
  await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,null,{timeout:30000});
  await premiumCapture(p,variant+"-"+label+"-third-person");captures.push(variant+"-"+label+"-third-person");
  await p.setViewportSize({width:844,height:390});await waitMovementReady(p);
  // A short real touch movement along the central/rear lane proves that the
  // same position remains playable after changing decorative materials.
  const origin=await read(),dest=[1,-1,1.5,-1.5].map(dz=>({x:origin.x,z:origin.z+dz})).find(v=>!blocked(v.x,v.z)&&Array.from({length:10},(_,i)=>!blocked(v.x,origin.z+(v.z-origin.z)*i/9)).every(Boolean));assert(dest);
  const cdp=await ctx.newCDPSession(p),box=await p.locator("#touch").boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  await send("touchStart",[{x:cx,y:cy,id:1}]);let arrived=false;try{for(let i=0;i<250;i++){const q=await read(),dx=dest.x-q.x,dz=dest.z-q.z,n=Math.hypot(dx,dz);if(n<.20){arrived=true;break;}const fw=(dx*q.fx+dz*q.fz)/n,rt=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.7,Math.max(.25,n*.7+.18));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});}}finally{await send("touchEnd",[]);await cdp.detach();}assert(arrived,"real movement failed");const end=await read();assert(Math.hypot(end.x-origin.x,end.z-origin.z)>.7&&Math.abs(end.y-h)<.14);
  samples.push({variant,label,before:current,after:end});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("FORBIDDEN_MATERIALS_TWO_LEVELS_NATIVE_MATCHED_SAVES_REAL_MOVEMENT_GATE_PASS",JSON.stringify({captures,samples:samples.length}));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external,captures},null,2));await browser.close();}
