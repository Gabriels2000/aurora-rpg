// Real browser, native pixels from the legitimate Grimório review path.
// Mastered curriculum is a test fixture, not evidence of acquiring it.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {LOTE8_MAGIC_IDS} from "./src/lote8-magic-intent.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {captureRefinedPhase} from "./capture-refined-phase.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"refined-all-review-evidence";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
const records=Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|1[0-5])$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const story={...base,academicAccess:grant.progress,lessonProgress:{version:1,records},narrativeProgress:{...emptyNarrativeProgress(),spellPractice:{version:1,completed:PRACTICE_STATIONS.map(s=>s.spell)}}};
const snap=()=>p.evaluate(()=>{const d=window.__auroraDebug,save=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));delete save.updatedAt;return {save,room:d.room,position:d.player.position.asArray(),camera:[d.camera.alpha,d.camera.beta,d.camera.radius,d.camera.mode],lights:d.scene.lights.filter(l=>l.isEnabled()).length};});
async function reviewButton(page,spell){
 const target=page.locator('[data-magic-review="'+spell+'"]'),pager=page.getByRole('navigation',{name:'Páginas do grimório'}),previous=pager.getByRole('button',{name:'Página anterior'}),next=pager.getByRole('button',{name:'Próxima página'});
 for(let i=0;i<30&&!await target.isVisible()&&!await previous.isDisabled();i++)await previous.click();
 for(let i=0;i<30&&!await target.isVisible()&&!await next.isDisabled();i++)await next.click();
 assert(await target.isVisible(),'review unavailable through real pagination: '+spell);return target;
}
try{
 await p.addInitScript(story=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},story);
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraDebug.paused,null,{timeout:90000});await waitMovementReady(p);
 const requested=process.env.AURORA_REVIEW_SPELLS?.split(",")??LOTE8_MAGIC_IDS;assert(requested.every(id=>LOTE8_MAGIC_IDS.includes(id)));
 for(const spell of requested){
  await p.locator("#compass").click();await p.locator('[data-grim-tab="spells"]').click();
  const before=await snap();await (await reviewButton(p,spell)).click();
  const capture=await captureRefinedPhase(p,spell+"-response",{kind:"review",spell,phase:"response",out});
  assert.equal(capture.status.supplementalMeshes.length,1);assert(capture.telemetry.activeLights<=3&&capture.telemetry.drawCalls<=150&&capture.telemetry.estimatedSceneResourceMiB<=105);
  samples.push({spell,triangles:capture.status.refined.triangles,telemetry:capture.telemetry,render:capture.render,status:capture.status.refined});
  await p.locator("#lote8MagicReviewSkip").waitFor({state:"hidden",timeout:30000});await waitMovementReady(p);
  const after=await snap();assert.deepEqual(after.save,before.save);assert.deepEqual(after.position,before.position);assert.deepEqual(after.camera,before.camera);assert.equal(after.room,before.room);assert.equal(after.lights,before.lights);
  console.log("REFINED_REVIEW_NATIVE_CAPTURE",spell,JSON.stringify(samples.at(-1)));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("REFINED_REVIEW_ALL_SELECTED_RENDERED_AND_RESTORED_PASS",requested.join(","));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
