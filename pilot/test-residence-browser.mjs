import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.RESIDENCE_TEST_URL||"http://127.0.0.1:4198";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];
function record(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});}
async function ready(page,room){await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel").hidden&&!document.getElementById("sceneTransition").classList.contains("is-active")&&!document.querySelector("dialog[open]")&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});}
async function teleport(page,x,z,actor){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);},{x,z});if(actor)await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:20000,polling:50});}
const seed=({house,registration=5,room="hall",x=0,z=-53.2})=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration,actionDay:1,actionBlockIndex:2}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}]}));
};
try{
  for(const house of ["Aurora","Brumafria","Raizalta"]){
    const room="residence-"+house.toLowerCase();
    const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
    const page=await c.newPage();record(page);await page.addInitScript(seed,{house});
    await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");
    await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="grand-stairs");
    await page.locator("#touchInteract").tap();await page.locator("#residenceChoices").waitFor({state:"visible"});
    const other=["aurora","brumafria","raizalta"].find(x=>x!==house.toLowerCase());
    await page.locator('[data-residence="'+other+'"]').tap();
    assert((await page.locator("#dialogText").innerText()).includes("Acesso bloqueado"));assert.equal(await page.evaluate(()=>window.__auroraDebug.room),"hall");
    await page.locator('[data-residence="'+house.toLowerCase()+'"]').tap();await ready(page,room);
    const stats=await page.evaluate(()=>window.__auroraDebug.getSectorStatus());
    assert.equal(stats.activeSectorId,room);
    const geometryOnly=await page.evaluate(()=>{const d=window.__auroraDebug,s=d.getSectorStatus();return s.childMeshes-d.scene.meshes.filter(m=>m.name.startsWith("População •")).length;});
    assert.equal(geometryOnly,12);
    assert.equal(await page.evaluate(()=>window.__auroraDebug.getResidenceProbe(5.75,-5.85).blocked),true);
    await teleport(page,0,-1.0);
    const before=await page.evaluate(()=>window.__auroraDebug.player.position.z);
    const canvas=page.locator("#renderCanvas");await canvas.focus();
    // The room loads during the fade, before the input gate reopens.
    await page.keyboard.down("w");
    try{
      await page.waitForFunction(()=>window.__auroraDebug.input.down<0,null,{timeout:5000});
      await page.waitForFunction(old=>window.__auroraDebug.player.position.z<old-1.4,before,{timeout:20000,polling:100});
    }finally{await page.keyboard.up("w");}
    assert((await page.evaluate(()=>window.__auroraDebug.player.position.z))<-2.18);
    await page.waitForFunction(h=>document.getElementById("miniMapCoords").textContent==="Dormitório "+h,house);
    await page.locator("#miniMapPanel").tap();await page.locator('[data-map-sector="'+room+'"]').waitFor({state:"visible"});
    assert((await page.locator("#castleMapLocation").innerText()).includes("Dormitório "+house));
    await page.locator("#closeCastleMap").tap();
    await page.reload({waitUntil:"domcontentloaded"});await ready(page,room);
    assert((await page.evaluate(()=>window.__auroraDebug.player.position.z))<-2.18);
    if(house==="Aurora"){
      await teleport(page,-4.12,-5.85,"residence-rest");
      await page.locator("#touchInteract").tap();
      await page.locator("#residencePoseEndDay").tap();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).arrivalDayClosed===true);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionDay),2);
      await page.locator("#dialogClose").tap();
      await page.waitForTimeout(600);
      await page.locator("#touchInteract").tap();
      await page.locator("#residencePoseEndDay").tap();
      await page.waitForFunction(()=>document.getElementById("storyDialog").style.display==="block");
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionDay),2);
      await page.locator("#dialogClose").tap();
      console.log("RESIDENCE_BED_DAY_CLOSURE_ONCE_PASS");
      await page.locator("#journeyButton").tap();
      const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const path=await download.path();
      const otherDevice=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
      const target=await otherDevice.newPage();record(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
      await target.locator("#journeyButton").tap();
      await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(path)]);
      await ready(target,room);assert((await target.evaluate(()=>window.__auroraDebug.player.position.z))<-2.18);assert.equal(await target.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).arrivalDayClosed),true);
      await otherDevice.close();await page.locator("#journey form button").tap();
    }
    await teleport(page,0,7.5,"residence-exit");await page.locator("#touchInteract").tap();await ready(page,"hall");
    assert((await page.evaluate(()=>window.__auroraDebug.getSectorStatus().lastResidenceDisposal)).disposed);
    assert(!(await page.evaluate(()=>window.__auroraDebug.scene.transformNodes.map(n=>n.name))).some(name=>name.startsWith("População da Academia • residence-")));
    await c.close();
    console.log("RESIDENCE_USER_ROUTE_DENIAL_MOVEMENT_MAP_RELOAD_EXIT_PASS",house);
  }
  assert.deepEqual(errors,[]);console.log("HOUSE_RESIDENCE_BROWSER_AND_PORTABLE_SAVE_PASS");
}finally{await browser.close();}
