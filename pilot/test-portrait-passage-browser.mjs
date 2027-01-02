import assert from "node:assert/strict";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {PORTRAIT_PASSAGE as route,passageActors} from "./src/portrait-passage-state.js";
const url=process.env.PASSAGE_TEST_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
let lessons=emptyLessonProgress();
for(const l of LESSONS.filter(l=>["y1_magia_01","y1_historia_01"].includes(l.id)))for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const result=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(result.ok&&result.changed);lessons=result.progress;}
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:lessons};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1},{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
const authorized={...emptyNarrativeProgress(),guardian:{accepted:true,reported:true},research:{...emptyNarrativeProgress().research,consulted:true,authorized:true},fieldNotes:{version:1,catalog:true,greenhouses:[]}};
const errors=[];
function record(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});}
async function ready(page){await page.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room==="hall"&&d.frameCount>3&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel").hidden&&!document.getElementById("sceneTransition").classList.contains("is-active")&&d.getSectorStatus().loaded;},null,{timeout:90000});}
const seed=({story,wallet,pos})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:pos.x,z:pos.z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));};
async function enter(qualified,pos=passageActors[0]){
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await c.newPage();record(p);
 await p.addInitScript(seed,{story:{...base,narrativeProgress:qualified?authorized:emptyNarrativeProgress()},wallet,pos});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p);return{c,p};
}
async function status(page){return page.evaluate(()=>window.__auroraDebug.getPortraitPassageStatus());}
async function tapActor(page,actor){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:20000});await page.locator("#touchInteract").tap();}
async function move(page,dz,limit,sign){
 const cdp=await page.context().newCDPSession(page),r=await page.locator("#touch").boundingBox(),c={x:r.x+r.width/2,y:r.y+r.height/2,id:1};
 const v=await page.evaluate(dz=>{const c=window.__auroraDebug.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{u:-dz*f.x,v:-dz*f.z};},dz);
 const q={x:c.x+v.u*r.width*.35,y:c.y+v.v*r.height*.35,id:1};
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});
 try{await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[q]});await page.waitForFunction(()=>{const d=window.__auroraDebug;return d.activePointers.length===1&&Math.hypot(d.input.right,d.input.down)>.1;},null,{timeout:5000});await page.waitForFunction(({limit,sign})=>(window.__auroraDebug.player.position.z-limit)*sign>=0,{limit,sign},{timeout:30000});}
 finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
}
async function checkJournal(page,count){await page.locator("#compass").tap();await page.locator('[data-grim-tab="history"]').tap();assert.equal(await page.locator(".grim-card").filter({hasText:route.label}).count(),count);await page.locator("#bookClose").tap();}
async function snapshot(page,name){
 if(!process.env.PASSAGE_SCREENSHOT_DIR)return;
 const scale=await page.evaluate(()=>{const s=window.__auroraDebug.scene,e=s.getEngine(),old=e.getHardwareScalingLevel();e.setHardwareScalingLevel(1/.9);s.render();return old;});
 try{await page.waitForTimeout(200);await page.screenshot({path:process.env.PASSAGE_SCREENSHOT_DIR+"/"+name+".png"});}
 finally{await page.evaluate(scale=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(scale),scale);}
}
try{
 const locked=await enter(false);await tapActor(locked.p,passageActors[0].id);
 assert((await locked.p.locator("#dialogText").innerText()).includes("fechado"));assert.equal(await locked.p.locator("#portraitPassageToggle").count(),0);
 assert.equal((await status(locked.p)).record,null);assert(!(await status(locked.p)).atlasVisible);await locked.c.close();
 const backwards=await enter(true,passageActors[1]);await tapActor(backwards.p,passageActors[1].id);
 assert((await backwards.p.locator("#dialogText").innerText()).includes("antes do registro"));assert.equal(await backwards.p.locator("#portraitPassageToggle").count(),0);await backwards.c.close();
 const {c,p:page}=await enter(true);assert(!(await status(page)).atlasVisible);
 await checkJournal(page,0);
 await snapshot(page,"portrait-closed");
 await tapActor(page,passageActors[0].id);await page.locator("#portraitPassageToggle").tap();
 await page.waitForFunction(()=>window.__auroraDebug.getPortraitPassageStatus().record?.open===true);
 await page.locator("#dialogClose").tap();
 await page.waitForFunction(()=>window.__auroraDebug.getPortraitPassageStatus().geometry.passable);
 assert((await status(page)).atlasVisible);
 for(const z of [route.portraitZ,route.trophyZ])assert(!await page.evaluate(({x,z})=>window.__auroraDebug.getHallProbe(x,z).blocked,{x:route.x,z}));
 await snapshot(page,"portrait-open");
 await move(page,-1,-45,-1);await page.waitForFunction(()=>document.getElementById("miniMapCoords").textContent.includes("Atalho de circulação"));
 const pos=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));assert(Math.abs(pos.x-route.x)<.25);
 await snapshot(page,"portrait-in-corridor");
 await page.reload({waitUntil:"domcontentloaded"});await ready(page);assert((await status(page)).geometry.passable);assert((await status(page)).atlasVisible);
 assert(Math.abs(await page.evaluate(()=>window.__auroraDebug.player.position.z)-pos.z)<.35);
 // Import a portable snapshot into a second phone orientation while the
 // protagonist is physically between the opened panels.
 await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const path=await download.path();
 await page.locator("#journey form button").tap();const receiver=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),target=await receiver.newPage();record(target);target.on("dialog",d=>d.accept());
 await target.goto(url,{waitUntil:"domcontentloaded"});await target.waitForFunction(()=>window.__auroraAssetStatus?.().protagonistLoaded&&!window.__auroraDebug?.paused);
 await target.locator("#journeyButton").tap();await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(path)]);await ready(target);
 assert((await status(target)).record.open&&Math.abs(await target.evaluate(()=>window.__auroraDebug.player.position.z)-pos.z)<.35);await receiver.close();
 await move(page,-1,-50.4,-1);await tapActor(page,passageActors[1].id);await page.locator("#portraitPassageToggle").tap();await page.locator("#dialogClose").tap();
 await page.waitForFunction(()=>window.__auroraDebug.getPortraitPassageStatus().geometry.amount===0);assert((await status(page)).atlasVisible&&!(await status(page)).record.open);
 for(const z of [route.portraitZ,route.trophyZ])assert(await page.evaluate(({x,z})=>window.__auroraDebug.getHallProbe(x,z).blocked,{x:route.x,z}));
 await checkJournal(page,1);
 await tapActor(page,passageActors[1].id);await page.locator("#portraitPassageToggle").tap();await page.locator("#dialogClose").tap();await page.waitForFunction(()=>window.__auroraDebug.getPortraitPassageStatus().geometry.passable);
 await move(page,1,-39.9,1);await checkJournal(page,1);
 assert.deepEqual(errors,[]);console.log("PORTRAIT_PASSAGE_TOUCH_BOTH_DIRECTIONS_CLOSE_RELOAD_PORTABLE_AND_UNIQUE_GRIMOIRE_PASS");await c.close();
}finally{await browser.close();}
