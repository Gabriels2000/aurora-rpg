// Actual browser review entry, touch, auto-finish/skip, camera and save gates.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(grant.changed);
const records=Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]));
const mastered={...base,academicAccess:grant.progress,lessonProgress:{version:1,records},narrativeProgress:{...emptyNarrativeProgress(),spellPractice:{version:1,completed:["ventus","motus","aqua"]}}};
const seed=({story,room,x,z})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:story.questStep===6,inventory:[]}));};
const errors=[];function watch(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push(r.url());});}
async function open(story,room,x,z){const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();watch(p);await p.addInitScript(seed,{story,room,x,z});await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000});await waitMovementReady(p);return {ctx,p};}
async function grimoire(p){await p.locator("#compass").tap();await p.locator('[data-grim-tab="spells"]').tap();}
const snapshot=p=>p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,story=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));delete story.updatedAt;return{position:d.player.position.asArray(),room:d.room,story,camera:{alpha:c.alpha,beta:c.beta,radius:c.radius,mode:c.mode,target:c.target.asArray()},lights:d.scene.lights.filter(l=>l.isEnabled()).length};});
const status=p=>p.evaluate(()=>window.__auroraDebug.getMagicReviewStatus());
async function reviewButton(page,spell){
 const target=page.locator('[data-magic-review="'+spell+'"]'),pager=page.getByRole('navigation',{name:'Páginas do grimório'}),previous=pager.getByRole('button',{name:'Página anterior'}),next=pager.getByRole('button',{name:'Próxima página'});
 for(let i=0;i<30&&!await target.isVisible()&&!await previous.isDisabled();i++)await previous.click();
 for(let i=0;i<30&&!await target.isVisible()&&!await next.isDisabled();i++)await next.click();
 assert(await target.isVisible(),'review unavailable through real pagination: '+spell);return target;
}
try{
 const locked=await open({...base,questStep:4,registration:0,selectedHouse:null,litLanterns:[],actionDay:1,actionBlockIndex:2,arrivalDayClosed:false},"court",0,8);
 try{await grimoire(locked.p);assert.deepEqual(await locked.p.locator("[data-magic-review]").evaluateAll(b=>b.map(x=>x.dataset.magicReview)),["lumen"]);}finally{await locked.ctx.close();}
 const phone=await open(mastered,"hall",0,-15.7);try{
  const p=phone.p;await grimoire(p);const ids=await p.locator("[data-magic-review]").evaluateAll(b=>b.map(x=>x.dataset.magicReview));assert.deepEqual(ids,["lumen","ventus","motus","aqua","clarus"]);
  const before=await snapshot(p);await (await reviewButton(p,'ventus')).tap();await p.locator("#lote8MagicReviewSkip").waitFor({state:"visible"});assert((await status(p)).active);
  assert.deepEqual((await snapshot(p)).position,before.position);assert.equal((await snapshot(p)).room,before.room);assert((await snapshot(p)).lights<=3);
  await p.locator("#lote8MagicReviewSkip").tap();await p.locator("#lote8MagicReviewSkip").waitFor({state:"hidden"});assert(!(await status(p)).active);await waitMovementReady(p);
  const after=await snapshot(p);assert.deepEqual(after.story,before.story);assert.deepEqual(after.position,before.position);assert.equal(after.camera.alpha,before.camera.alpha);assert.equal(after.camera.beta,before.camera.beta);assert.equal(after.camera.radius,before.camera.radius);assert.equal(after.camera.mode,before.camera.mode);
  await p.setViewportSize({width:844,height:390});await grimoire(p);const beforeAuto=await snapshot(p);
  await (await reviewButton(p,'aqua')).tap();await p.locator("#lote8MagicReviewSkip").waitFor({state:"visible"});
  await p.waitForFunction(()=>{const s=window.__auroraDebug.getMagicReviewStatus();return s.active&&s.review?.stage?.response?.water>.15;},undefined,{timeout:25000});
  await p.locator("#lote8MagicReviewSkip").waitFor({state:"hidden",timeout:30000});await waitMovementReady(p);
  const afterAuto=await snapshot(p);assert.deepEqual(afterAuto.story,beforeAuto.story);assert.deepEqual(afterAuto.position,beforeAuto.position);assert.equal(afterAuto.camera.mode,beforeAuto.camera.mode);assert.equal(afterAuto.camera.alpha,beforeAuto.camera.alpha);assert.equal(afterAuto.camera.beta,beforeAuto.camera.beta);assert.equal(afterAuto.camera.radius,beforeAuto.camera.radius);
  assert.equal(await p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Revisão-")&&m.isEnabled()).length),0);
  if(process.env.AURORA_CAPTURE_DIR){
   await p.setViewportSize({width:1920,height:1080});await grimoire(p);const beforeLumen=await snapshot(p);
   await (await reviewButton(p,'lumen')).tap();
   await p.waitForFunction(()=>{const r=window.__auroraDebug.getMagicReviewStatus();return r.active&&r.review?.stage?.response?.lumenLight>.85&&document.getElementById("lote8MagicReviewBeat")?.textContent.includes("cristal");},undefined,{timeout:30000});
   await premiumCapture(p,"lumen-revisao-cinematografica-1920x1080");
   if(await p.locator("#lote8MagicReviewSkip").isVisible())await p.locator("#lote8MagicReviewSkip").tap();
   await waitMovementReady(p);const endLumen=await snapshot(p);
   assert.deepEqual(endLumen.story,beforeLumen.story);assert.deepEqual(endLumen.position,beforeLumen.position);assert.equal(endLumen.camera.mode,beforeLumen.camera.mode);
  }
  await p.keyboard.down("w");await p.waitForFunction(pos=>Math.hypot(window.__auroraDebug.player.position.x-pos[0],window.__auroraDebug.player.position.z-pos[2])>.15,afterAuto.position,{timeout:10000});await p.keyboard.up("w");
 }finally{await phone.ctx.close();}
 assert.deepEqual(errors,[]);console.log("LOTE8_MAGIC_REVIEW_ACTUAL_GRIMOIRE_LEARNED_TOUCH_CINEMA_RESTORE_NO_PROGRESS_PASS",isWebKit?"WebKit":"Chromium");
}finally{await browser.close();}
