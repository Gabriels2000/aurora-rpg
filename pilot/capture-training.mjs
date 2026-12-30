import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199";
const out=process.env.AURORA_CAPTURE_DIR;await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();
for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){
 const grant=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(grant.changed);access=grant.progress;
}
const story={...base,academicAccess:access};
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-3",x:-12.15,z:-21.8}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
 await page.goto(url,{waitUntil:"domcontentloaded",timeout:90000});
 await page.waitForFunction(()=>{const d=window.__auroraDebug;return d?.room==="academic-floor-3"&&d.frameCount>8},null,{timeout:120000});
 const tag="patio";
async function capture(label){
 const [png,w,h,mode]=await page.evaluate(()=>new Promise(resolve=>{
   const d=window.__auroraDebug,e=d.scene.getEngine();
   e.setHardwareScalingLevel(1);
   d.scene.onAfterRenderObservable.addOnce(()=>resolve([e.getRenderingCanvas().toDataURL(),e.getRenderWidth(),e.getRenderHeight(),d.getCameraModeStatus().mode]));
 }));
 assert.deepEqual([w,h,mode],[width,height,label]);
 await writeFile(out+"/"+tag+"-"+label+".png",Buffer.from(png.split(",")[1],"base64"));
 console.log(tag,label,w,h);
}
await capture('classic');

 await page.keyboard.press("c");
 await page.waitForFunction(()=>{const m=window.__auroraDebug.getCameraModeStatus();return m.mode==="near"&&!m.transition},null,{timeout:150000});
 await capture("near");
 const result=await page.evaluate(()=>{const d=window.__auroraDebug;return {position:d.player.position.asArray(),mode:d.getCameraModeStatus(),metrics:d.telemetry(),sha:document.querySelector("#buildCommit").textContent};});
 await writeFile(out+"/patio.json",JSON.stringify(result,null,2));
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
