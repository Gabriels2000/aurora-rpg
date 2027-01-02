import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];
try{
 for(const house of ["Aurora","Brumafria","Raizalta"]){
  const room="residence-"+house.toLowerCase(),context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await context.newPage();
  p.on("pageerror",e=>errors.push(e.message));await p.addInitScript(({house,room})=>{if(localStorage.getItem("aurora-pilot-v1"))return;
   localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x:0,z:3}));
   localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,housingWing:"masculina"}));
   localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
  },{house,room});await p.goto(url,{waitUntil:"domcontentloaded"});
  await p.waitForFunction(room=>{const d=window.__auroraDebug;return d?.room===room&&window.__auroraAssetStatus?.().metadataLoaded&&d.getPopulationStatus()?.active.length===4&&!d.paused;},room,{timeout:90000});
  const residents=await p.evaluate(()=>window.__auroraDebug.getPopulationStatus().active);
  assert(residents.every(a=>a.kind==="student"&&a.house===house&&Math.abs(a.x)<4&&a.z>=0&&a.z<6),JSON.stringify(residents));
  let met=null;
  for(const c of residents){const moved=await p.evaluate(id=>{const d=window.__auroraDebug,a=d.getPopulationStatus().active.find(x=>x.id===id);if(!a)return false;
   const pt=[[a.x+.65,a.z],[a.x-.65,a.z],[a.x,a.z+.65],[a.x,a.z-.65]].find(([x,z])=>!d.getResidenceProbe(x,z).blocked);if(!pt)return false;d.player.position.set(pt[0],0,pt[1]);d.collider.position.set(pt[0],.86,pt[1]);d.camera.target.set(pt[0],1.05,pt[1]);return true;
  },c.id);if(!moved)continue;const f=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(f=>window.__auroraDebug.frameCount>=f+2,f);
  if(await p.evaluate(id=>window.__auroraDebug.getNearbyActor()==="school-citizen-"+id,c.id)){met=c;break;}}
  assert(met,"No accessible resident available for actual dialogue");await p.locator("#touchInteract").tap();assert((await p.locator("#dialogText").innerText()).includes(met.name));
  const record=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));assert.deepEqual(record.narrativeProgress.contacts.met,[met.id]);assert.equal(record.actionBlockIndex,0);await p.locator("#dialogClose").tap();
  await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,7.5);d.collider.position.set(0,.86,7.5);d.camera.target.set(0,1.05,7.5);});
  await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="residence-exit");await p.locator("#touchInteract").tap();await p.waitForFunction(()=>window.__auroraDebug.room==="hall"&&!window.__auroraDebug.paused);
  assert(!(await p.evaluate(()=>window.__auroraDebug.scene.transformNodes.map(n=>n.name))).some(n=>n.startsWith("População da Academia • residence-")));
  console.log("RESIDENCE_REAL_COMMON_LIFE_DIALOGUE_DISPOSAL_PASS",house,met.name);await context.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
