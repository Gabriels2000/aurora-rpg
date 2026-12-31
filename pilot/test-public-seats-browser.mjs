// Existing admitted, authorized fixture; actual touch UI, actual rig joints,
// no scene loader/debug relocation. One page at a time. Not physical iPhone.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {cloisterActors} from "./src/cloister-court.js";
import {ARTES_ID,FUNDADORES_ID,districtById} from "./src/outdoor-districts.js";
import {publicSeatTarget,seatActors} from "./src/public-seats.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-6","academic-info-biblioteca_central"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...story,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}story.academicAccess=access;
const errors=[];let passed=0;
async function ready(p,room){await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&d.residencePose&&!document.querySelector("#sceneTransition.is-active,dialog[open]");},room,{timeout:90000,polling:100});}
const state=p=>p.evaluate(()=>{const d=window.__auroraDebug,s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {room:d.room,pose:d.residencePose,pos:[d.player.position.x,d.player.position.z],collider:[d.collider.position.x,d.collider.position.z],input:d.input,clock:[s.actionDay,s.actionBlockIndex,s.actionMinute??0],alpha:d.camera.alpha};});
async function open(p,id){await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});await p.locator("#touchInteract").tap();await p.locator("#residencePoseStart").waitFor({state:"visible"});}
async function sit(p){await p.locator("#residencePoseStart").tap();await p.waitForFunction(()=>window.__auroraDebug.residencePose?.active?.kind==="sit");}
async function stand(p){await p.waitForFunction(()=>!window.__auroraDebug.residencePose.active&&!window.__auroraDebug.dialogOpen);assert.deepEqual((await state(p)).input,{right:0,down:0});}
const cases=[["cloister",cloisterActors.find(a=>a.id==="cloister-convivio")],[FUNDADORES_ID,districtById(FUNDADORES_ID).actors.find(a=>a.id==="founders-rest")],... [ARTES_ID,FUNDADORES_ID].flatMap(id=>seatActors(id,districtById(id).plan).map(actor=>[id,actor]))];
assert.equal(cases.length,5);
try{for(const [room,actor] of cases){
 if(districtById(room))seatActors(room,districtById(room).plan);
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 await p.addInitScript(({story,room,actor})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x:actor.x,z:actor.z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},{story,room,actor});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,room);const before=await state(p),t=publicSeatTarget(room,actor.id);
 await open(p,actor.id);assert((await p.locator("#dialogText").innerText()).includes(actor.message));assert.equal(await p.locator("#residencePoseEndDay").count(),0);await p.locator("#dialogClose").tap();await stand(p);
 await open(p,actor.id);await sit(p);const seated=await state(p);assert.deepEqual(seated.pos,before.pos);assert.deepEqual(seated.collider,before.collider);assert.deepEqual(seated.clock,before.clock);assert(Math.hypot(seated.pose.pelvis.x-t.x,seated.pose.pelvis.z-t.z)<.07&&Math.abs(seated.pose.pelvis.y-(t.y+.12))<.07);assert(seated.pose.footL.y<seated.pose.shinL.y-.1);assert((seated.pose.shinL.x-seated.pose.thighL.x)*Math.sin(t.yaw)+(seated.pose.shinL.z-seated.pose.thighL.z)*Math.cos(t.yaw)>.10);assert(await p.locator("#touch").isHidden());
 await p.keyboard.down("w");try{await p.waitForTimeout(250);assert.deepEqual((await state(p)).pos,before.pos);assert.deepEqual((await state(p)).input,{right:0,down:0});}finally{await p.keyboard.up("w");}
 await p.setViewportSize({width:844,height:390});assert((await state(p)).pose.active);await p.locator("#dialogClose").tap();await stand(p);assert.deepEqual((await state(p)).pos,before.pos);assert(await p.locator("#touch").isVisible());
 await open(p,actor.id);await sit(p);await p.reload({waitUntil:"domcontentloaded"});await ready(p,room);await stand(p);assert.deepEqual((await state(p)).pos,before.pos);assert.deepEqual((await state(p)).clock,before.clock);passed++;await context.close();
 }assert.deepEqual(errors,[]);assert.equal(passed,5);console.log("PUBLIC_SEATS_REAL_TOUCH_FIVE_SEATS_RIG_CANCEL_ROTATION_RELOAD_CLOCK_PASS");
}finally{await browser.close();}
