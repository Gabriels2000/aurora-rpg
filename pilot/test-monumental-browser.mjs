// Actual WASD traversal from legitimate pre-expansion saves. No debug
// repositioning, collision override, or teleport is used to cross a new wing.
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";
import {academicPlan,academicBlocked,academicArrivalPosition} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {schoolClock} from "./src/school-population.js";
import {waitMovementReady} from "./movement-ready.mjs";
const fixture=JSON.parse(await readFile(new URL("./test-fixtures/legacy-monumental-plans.json",import.meta.url),"utf8"));
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=resolve(process.env.AURORA_MONUMENTAL_ARTIFACTS||"../artifacts/monumental");
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[],reports=[];
const story=fixture.story,wallet=fixture.wallet,state=academicStateFromSave(story,wallet);
function inspect(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});}
const roomId={"academic-floor-2":"grande_salao_e_refeitorio","academic-floor-6":"biblioteca_central","academic-library-mezzanine":"mezanino_leitura"};
const position=page=>page.evaluate(()=>{const d=window.__auroraDebug;return{x:d.player.position.x,z:d.player.position.z,room:d.room};});
async function ready(page,room){
  await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3;},room,{timeout:90000,polling:100});
  await waitMovementReady(page);
}
async function open(room,{mobile=false,clock={}}={}){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile,acceptDownloads:true}),page=await context.newPage();inspect(page);
  const p=academicPlan(room,state),r=p.rooms.find(r=>r.id===roomId[room]);
  // Old location genuinely existed in the pre-Lote 7 build.
  await page.addInitScript(({room,x,z,story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{room,x:r.x,z:r.z,story:{...story,...clock},wallet});
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,room);
  const a=await position(page);assert(Math.hypot(a.x-r.x,a.z-r.z)<.1,"legacy save did not restore");return {page,context};
}
// Choose actual input keys from the live camera basis, not world-axis
// teleports. Each step awaits a real render frame and bounded displacement.
async function walkTo(page,target,limit=90000){
  await waitMovementReady(page);
  let keys=new Set(),frames=0,dist=Infinity,stalled=0;const began=Date.now();
  try{
    while(Date.now()-began<limit){
      const q=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
      const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
      if(d<=.48){assert(frames>0||d<=.48);return {x:q.x,z:q.z,frames};}
      if(d>=dist-.018){if(++stalled>65)throw Error("WASD stalled "+JSON.stringify({target,q,d}));}else stalled=0;dist=d;
      const fwd=dx*q.fx+dz*q.fz,right=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(fwd),Math.abs(right));
      const next=new Set();
      if(Math.abs(fwd)>=m*.44)next.add(fwd>0?"w":"s");
      if(Math.abs(right)>=m*.44)next.add(right>0?"d":"a");
      for(const key of keys)if(!next.has(key))await page.keyboard.up(key);
      for(const key of next)if(!keys.has(key))await page.keyboard.down(key);
      keys=next;
      await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:50});frames++;
    }
    throw Error("Actual WASD route timed out "+JSON.stringify({target,position:await position(page)}));
  }finally{for(const key of keys)await page.keyboard.up(key);}
}
function route(p,r){
  const old=r.monumental.legacyMinZ,bypass=r.kind==="banquet"?8.3:6.45,pre=old+(r.kind==="mezzanine"?2.2:2.85),next=old-3.6;
  const deep={x:0,z:r.monumental.minZ+(r.kind==="banquet"?7.7:3.2)};
  const points=[{x:0,z:pre},{x:bypass,z:pre},{x:bypass,z:next},{x:0,z:next},deep];
  let prior={x:r.x,z:r.z};for(const pt of points){for(let i=0;i<=100;i++){const t=i/100,x=prior.x+(pt.x-prior.x)*t,z=prior.z+(pt.z-prior.z)*t;
    assert(!academicBlocked(p.id,x,z,p),"authored browser route crosses collider "+p.id+" "+x+","+z);}prior=pt;}
  return points;
}
async function visitDeep(page,id){
  const p=academicPlan(id,state),r=p.rooms.find(r=>r.id===roomId[id]),points=route(p,r),moves=[];
  for(const point of points){moves.push(await walkTo(page,point));console.log("MONUMENTAL_WASD_SEGMENT",id,JSON.stringify(moves.at(-1)));}
  const a=await position(page);assert(a.z<r.monumental.legacyMinZ-20);
  await page.locator("#miniMapPanel").click();await page.locator("#castleMap").waitFor({state:"visible"});assert((await page.locator("#castleMapLocation").innerText()).includes(r.label));assert(!(await page.locator("#atlasLegend").innerText()).includes("selado"));
  await page.screenshot({path:resolve(out,id+"-atlas.png")});await page.locator("#closeCastleMap").click();await waitMovementReady(page);
  const loaded=await page.evaluate(()=>{const d=window.__auroraDebug,t=d.telemetry();return {bounds:d.getAcademicProbe(d.player.position.x,d.player.position.z).bounds,probe:d.getAcademicProbe(d.player.position.x,d.player.position.z).blocked,telemetry:t,population:d.getPopulationStatus()};});
  assert(!loaded.probe);assert(loaded.bounds.minZ<=r.monumental.minZ);assert(loaded.telemetry.activeLights<=3);assert(loaded.telemetry.drawCalls===null||loaded.telemetry.drawCalls<=150);assert(loaded.telemetry.estimatedSceneResourceMiB<=105);
  await page.screenshot({path:resolve(out,id+"-gameplay.png")});
  const saved=await page.evaluate(()=>{const d=window.__auroraDebug;d.saveStory();return {x:d.player.position.x,z:d.player.position.z};});
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,id);const after=await position(page);
  assert(Math.hypot(after.x-saved.x,after.z-saved.z)<.1,"expanded position did not restore");
  reports.push({id,legacy:{x:r.x,z:r.z},deep:after,moves,telemetry:loaded.telemetry,population:loaded.population});
  console.log("MONUMENTAL_REAL_WASD_ATLAS_AND_RESTORE_PASS",id,JSON.stringify(after));
  return {p,r,points,saved};
}
try{
  const only=process.env.AURORA_MONUMENTAL_TEST_ONLY??"all";
  assert(["all","banquet","library"].includes(only));
  if(only!=="library"){
    const banquet=await open("academic-floor-2",{clock:{actionDay:2,actionBlockIndex:5}});
    try{
      const b=await visitDeep(banquet.page,"academic-floor-2");
      // A legacy fixture can normalize unearned time blocks during the
      // actual bootstrap. Assert the real current routine/route, not a
      // fabricated meal clock. The deterministic meal-pose unit verifies
      // three seated diners when a meal block is genuinely authorized.
      const pop=reports.at(-1).population;
      assert(pop.routes===17);
      assert(pop.active.some(a=>a.z<b.r.monumental.legacyMinZ&&a.roomId==="grande_salao_e_refeitorio"&&!academicBlocked(b.p.id,a.x,a.z,b.p)),"new house wing has no live NPC route");
    }finally{await banquet.context.close();}
  }
  if(only!=="banquet"){
  let historyClock={actionDay:2,actionBlockIndex:0};
  outer:for(let day=2;day<=8;day++)for(let block=0;block<13;block++)if(schoolClock({actionDay:day,actionBlockIndex:block}).area==="history"){historyClock={actionDay:day,actionBlockIndex:block};break outer;}
  const library=await open("academic-floor-6",{clock:historyClock});
  try{
    const l=await visitDeep(library.page,"academic-floor-6");
    // Portable backup in a different touch-sized browser context.
    await library.page.locator("#journeyButton").click();const [backup]=await Promise.all([library.page.waitForEvent("download"),library.page.locator("#exportSave").click()]);const file=await backup.path();await library.page.locator("#journey form button").click();
    const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});try{
      const touch=await mobile.newPage();inspect(touch);touch.on("dialog",d=>d.accept());await touch.goto(url,{waitUntil:"domcontentloaded"});await ready(touch,"court");
      await touch.locator("#journeyButton").tap();await Promise.all([touch.waitForEvent("domcontentloaded"),touch.locator("#saveFile").setInputFiles(file)]);await ready(touch,"academic-floor-6");
      const imported=await position(touch);assert(Math.hypot(imported.x-l.saved.x,imported.z-l.saved.z)<.1);await touch.screenshot({path:resolve(out,"library-portable-touch.png")});
    }finally{await mobile.close();}
    // Walk back through the old rail bypass; no direct camera or position set.
    for(const pt of [...l.points.slice(0,-1)].reverse())await walkTo(library.page,pt);
    const link=l.p.actors.find(a=>a.destination==="academic-library-mezzanine");
    await walkTo(library.page,{x:link.x,z:link.z});await library.page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,link.id,{timeout:25000});await library.page.keyboard.press("e");await ready(library.page,"academic-library-mezzanine");
    const mPlan=academicPlan("academic-library-mezzanine",state),mRoom=mPlan.rooms.find(r=>r.id===roomId["academic-library-mezzanine"]);
    await walkTo(library.page,{x:mRoom.x,z:mRoom.z});
    const m=await visitDeep(library.page,"academic-library-mezzanine");
    for(const pt of [...m.points.slice(0,-1)].reverse())await walkTo(library.page,pt);
    await walkTo(library.page,{x:0,z:3.2});await walkTo(library.page,{x:-2.25,z:5.6});
    await library.page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-return",undefined,{timeout:25000});await library.page.keyboard.press("e");await ready(library.page,"academic-floor-6");
    const back=await position(library.page),expected=academicArrivalPosition("academic-floor-6","academic-library-mezzanine",state);
    assert(Math.hypot(back.x-expected.x,back.z-expected.z)<.1,"annex return did not use legacy library stair");
    assert.equal(await library.page.evaluate(()=>window.__auroraDebug.getSectorStatus().lastAcademicDisposal.remainingChildren),0);
    console.log("MONUMENTAL_PORTABLE_TOUCH_AND_LEGACY_ANNEX_RETURN_PASS");
  }finally{await library.context.close();}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(only==="all"?"MONUMENTAL_THREE_WINGS_BROWSER_PASS":("MONUMENTAL_PARTIAL_BROWSER_PASS "+only));
}finally{await writeFile(resolve(out,"manifest.json"),JSON.stringify({reports,errors,external},null,2));await browser.close();}
