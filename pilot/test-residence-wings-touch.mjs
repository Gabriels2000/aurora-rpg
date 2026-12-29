import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright";
const url=process.env.RESIDENCE_TEST_URL||"http://127.0.0.1:4199";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];
function record(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});}
async function ready(page,room){await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});}
async function teleport(page,x,z,actor){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);},{x,z});if(actor)await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:20000,polling:50});}
async function holdTouch(page,sign,limit){
 const cdp=await page.context().newCDPSession(page);
 const b=await page.locator("#touch").boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
 const v=await page.evaluate(sign=>{const c=window.__auroraDebug.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{u:sign*f.z,v:-sign*f.x};},sign);
 const q={x:c.x+v.u*b.width*.35,y:c.y+v.v*b.height*.35,id:1};
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});
 try{await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[q]});await page.waitForFunction(({sign,limit})=>window.__auroraDebug.player.position.x*sign>limit,{sign,limit},{timeout:30000,polling:50});}
 finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
}
const seed=({house,room})=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x:0,z:6}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}]}));
};
try{
  for(const [house,wing,sign,label] of [["Aurora","feminina",-1,"Dormitório feminino"],["Raizalta","masculina",1,"Dormitório masculino"]]){
    const room="residence-"+house.toLowerCase(),otherWing=wing==="feminina"?"masculina":"feminina";
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
    const page=await context.newPage();record(page);await page.addInitScript(seed,{house,room});
    await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,room);
    for(const side of [-1,1])assert(await page.evaluate(side=>window.__auroraDebug.getResidenceProbe(side*7.6,5.75).blocked,side));
    await teleport(page,sign*6.78,5.75,"residence-wing-"+wing);
    await page.locator("#touchInteract").tap();await page.locator("[data-housing-wing]").first().waitFor({state:"visible"});
    await page.locator("#dialogClose").tap();
    assert.equal(await page.evaluate(()=>{window.__auroraDebug.saveStory();return JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).housingWing;}),null);
    await page.locator("#touchInteract").tap();await page.locator('[data-housing-wing="'+wing+'"]').tap();
    await page.waitForFunction(w=>window.__auroraDebug.getResidenceProbe(0,0).housingWing===w,wing);
    await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("porta desta ala foi aberta"));
    await page.locator("#dialogClose").tap();await page.waitForTimeout(600);
    assert(!await page.evaluate(side=>window.__auroraDebug.getResidenceProbe(side*7.6,5.75).blocked,sign));
    assert(await page.evaluate(side=>window.__auroraDebug.getResidenceProbe(-side*7.6,5.75).blocked,sign));
    await holdTouch(page,sign,8.2);
    await teleport(page,sign*10.85,5.75);
    await holdTouch(page,sign,12.45);
    await page.waitForFunction(label=>document.getElementById("miniMapCoords").textContent.includes(label),label);
    await page.locator("#miniMapPanel").tap();
    assert((await page.locator("#castleMapLocation").innerText()).includes(label));
    await page.locator("#closeCastleMap").tap();
    await page.reload({waitUntil:"domcontentloaded"});await ready(page,room);
    assert((await page.evaluate(()=>window.__auroraDebug.player.position.x))*sign>12.45);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).housingWing),wing);
    await teleport(page,sign*9.55,-1.63,"residence-future-years");
    await page.locator("#touchInteract").tap();
    assert((await page.locator("#dialogText").innerText()).includes("Fechados"));await page.locator("#dialogClose").tap();
    await teleport(page,sign*14.3,2.02,"residence-private-rest");
    await page.locator("#touchInteract").tap();
    await page.locator("#residencePoseEndDay").tap();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).arrivalDayClosed===true);
    await page.locator("#dialogClose").tap();await page.waitForTimeout(600);
    // The assignment, day closure and private position must travel together.
    await page.locator("#journeyButton").tap();
    const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
    const path=await download.path(),data=JSON.parse(readFileSync(path,"utf8"));
    assert.equal(data.records[1].housingWing,wing);
    const other=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
    const target=await other.newPage();record(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
    await target.locator("#journeyButton").tap();
    const forged=structuredClone(data);forged.records[1].housingWing=otherWing;
    await target.locator("#saveFile").setInputFiles({name:"wrong-wing.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(forged))});
    await target.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("incompatível"));
    assert.equal(await target.evaluate(()=>window.__auroraDebug.room),"court");
    await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(path)]);
    await ready(target,room);
    assert.equal(await target.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).housingWing),wing);
    assert((await target.evaluate(()=>window.__auroraDebug.player.position.x))*sign>12);
    await other.close();await page.locator("#journey form button").tap();
    await teleport(page,-sign*6.78,5.75,"residence-wing-"+otherWing);
    await page.locator("#touchInteract").tap();
    assert((await page.locator("#dialogText").innerText()).includes("Acesso bloqueado"));
    await page.locator("#dialogClose").tap();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).housingWing),wing);
    await teleport(page,0,7.5,"residence-exit");await page.locator("#touchInteract").tap();await ready(page,"hall");
    await context.close();
    console.log("RESIDENCE_WING_RUNTIME_ASSIGNMENT_MOVEMENT_PRIVATE_LOCK_BACKUP_PASS",house,wing);
  }
  assert.deepEqual(errors,[]);console.log("PRIVATE_WINGS_BROWSER_AND_FORGED_SAVE_REJECTION_PASS");
}finally{await browser.close();}
