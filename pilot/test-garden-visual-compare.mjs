// Reproducible silent pixel captures in two local builds. No debug state is
// persisted beyond the ordinary fixture. Same camera, player pose and quality.
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const urls={before:process.env.GARDEN_BEFORE_URL||"http://127.0.0.1:4230",after:process.env.GARDEN_AFTER_URL||"http://127.0.0.1:4231"},out=process.env.GARDEN_ARTIFACTS||"../artifacts/garden-visual";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const results={},native=process.env.GARDEN_NATIVE_CAPTURE==="1";
try{
 for(const [kind,url] of Object.entries(urls)){
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  try{
   await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:0,z:5.25}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
   await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="garden"&&d.frameCount>5&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});
   await page.locator("#quality").selectOption("high");await page.waitForFunction(()=>window.__auroraDebug.telemetry().qualityPreset==="high",null,{timeout:15000});
   if(native)await page.evaluate(()=>{const s=window.__auroraDebug.scene,e=s.getEngine(),force=()=>{if(Math.abs(e.getHardwareScalingLevel()-1)>.001)e.setHardwareScalingLevel(1);};force();s.onBeforeRenderObservable.add(force);});
   const original=await page.evaluate(()=>{const c=window.__auroraDebug.camera;return{left:c.orthoLeft,right:c.orthoRight,top:c.orthoTop,bottom:c.orthoBottom};});
   async function frame(x,z,overview,file){
    await page.evaluate(({x,z,overview,original,native})=>{const d=window.__auroraDebug,c=d.camera,p=d.player,s=d.scene;
      p.position.set(x,0,z);d.collider.position.set(x,.86,z);p.rotation.y=0;
      if(window.__gardenReviewCamera)s.onBeforeRenderObservable.remove(window.__gardenReviewCamera);
      const lock=()=>{c.target.set(x,2.25,z);c.alpha=1.41;c.beta=.94;const h=overview?20:original.top,aspect=1280/720;c.orthoLeft=-h*aspect;c.orthoRight=h*aspect;c.orthoTop=h;c.orthoBottom=-h;};
      lock();window.__gardenReviewCamera=s.onBeforeRenderObservable.add(lock);
      document.getElementById("gardenArtReview")?.remove();
      if(overview&&native){const style=document.createElement("style");style.id="gardenArtReview";style.textContent="body > :not(#game):not(canvas):not(script):not(style){visibility:hidden!important;}";document.head.append(style);}
    },{x,z,overview,original,native});
    const initial=await page.evaluate(()=>window.__auroraDebug.frameCount);await page.waitForFunction(({initial,frames})=>window.__auroraDebug.frameCount>=initial+frames,{initial,frames:native?2:5},{timeout:native?90000:15000});
    if(!native)await page.waitForTimeout(2700);await page.screenshot({path:out+"/"+(native?"native-":"")+file,timeout:90000});
    return await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera;return{render:d.telemetry(),target:{x:c.target.x,y:c.target.y,z:c.target.z},alpha:c.alpha,beta:c.beta,ortho:[c.orthoLeft,c.orthoRight,c.orthoTop,c.orthoBottom]};});
   }
   results[kind]={overview:await frame(0,-6.7,true,kind+"-overview.png"),gameplay:await frame(0,-2.1,false,kind+"-gameplay.png")};
   if(kind==="after")results[kind].annex=await frame(0,-14.5,false,"after-new-annex.png");
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
 for(const mode of ["overview","gameplay"]){
  const a=results.before[mode],b=results.after[mode];
  assert.deepEqual(a.ortho,b.ortho);assert.equal(a.alpha,b.alpha);assert.equal(a.beta,b.beta);assert.equal(a.render.renderWidth,b.render.renderWidth);assert.equal(a.render.renderHeight,b.render.renderHeight);if(native){assert.equal(a.render.renderWidth,1280);assert.equal(a.render.renderHeight,720);}
  assert(Math.hypot(a.target.x-b.target.x,a.target.z-b.target.z)<.05);
 }
 console.log("GARDEN_LIKE_FOR_LIKE_VISUAL_COMPARISON_PASS",JSON.stringify(results));
}finally{await browser.close();}
