import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
const fixture={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const economy={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
async function open(viewport,touch){
 const context=await browser.newContext({viewport,deviceScaleFactor:process.env.AURORA_NATIVE_SHOTS==="1"&&touch?2:1,isMobile:touch,hasTouch:touch,acceptDownloads:true});
 const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
 const story=fixture;
 await page.addInitScript(({story,economy})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:.2}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(economy));},{story,economy});
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.frameCount>5&&!d.paused;},undefined,{timeout:90000,polling:100});return {page,context};
}
try {
  const {page} = await open({width:844,height:390},true);
  await page.evaluate(()=>window.__auroraPlayerVitals.damage(80));
  await page.locator('#aurora-corner-hud[data-hp-state=low]').waitFor();
  for (const [width,height] of [[844,390],[390,844]]) {
    await page.setViewportSize({width,height});
    await page.locator('#objectiveDirection').waitFor();
    const bounds = await page.evaluate(async ()=>{
      await new Promise(requestAnimationFrame);
      return Object.fromEntries(['miniMapPanel','todayToggle','journeyButton','touchInteract'].map(id=>{
        const {top,bottom} = document.getElementById(id).getBoundingClientRect();
        return [id,{top,bottom}];
      }));
    });
    console.log(width,height,bounds);
    for (const button of [bounds.todayToggle,bounds.journeyButton]) {
      assert.ok(button.top >= bounds.miniMapPanel.bottom + 5);
      assert.ok(button.bottom <= height);
      if (bounds.touchInteract.top) assert.ok(button.bottom <= bounds.touchInteract.top);
    }
    await page.screenshot({path:(process.env.AURORA_CAPTURE_DIR || '/tmp')+'/hud-'+width+'.png'});
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
} finally { await browser.close(); }
