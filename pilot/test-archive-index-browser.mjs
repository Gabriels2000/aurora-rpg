// Physical source-catalog route in the authorized Library. No coordinate writes after initial checkpoint.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {trailFixture} from "./trail-fixture.mjs";
import {archiveIndexFixture} from "./archive-index-fixture.mjs";
import {ARCHIVE_MISSION,ARCHIVE_SECTOR,archiveLayout} from "./src/lote8-year1-mission-archive.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_ARCHIVE_ARTIFACTS||"archive-index-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const comparison=process.env.AURORA_SOURCE_COMPARISON==="1",f=archiveIndexFixture();if(comparison){const full=trailFixture(),{castleReview,...prior}=full.story.narrativeProgress;f.story={...f.story,narrativeProgress:prior};assert(validatePortableJourney({format:"Aurora.1",records:[f.position,f.story,f.wallet,null,null]}));}
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
const errors=[],external=[],moves=[],steps=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-6"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.scene.meshes.some(m=>m.name==="Cota física · archive-index");},null,{timeout:90000});await waitMovementReady(p);};
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};
const act=async id=>{await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});await p.locator("#touchInteract").tap();};
async function walk(x,z,tol=.24){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 let prior=await read(),start=prior,best=Infinity,stalled=0;const begin=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begin<120000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tol){moves.push({start,end:q,target:[x,z]});return;}
  if(d<best-.02){best=d;stalled=0;}else if(++stalled>100)throw Error("walk stall "+JSON.stringify({q,x,z}));
  const forward=(dx*q.fx+dz*q.fz)/d,right=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.90,Math.max(.26,d*.95+.18));await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
  await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:25});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);prior=next;
 }throw Error("walk timeout "+x+","+z+" "+JSON.stringify(await read()));}finally{await send("touchEnd",[]);}
}
async function shot(id){await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,id);await p.setViewportSize({width:390,height:844});}


const plan=academicPlan(ARCHIVE_SECTOR,f.state),[index,a,bookB,other]=archiveLayout(plan,(x,z)=>academicBlocked(ARCHIVE_SECTOR,x,z,plan));
const pathToLibrary=[[index.x,-8.6],[0,-8.6],[0,-43],[6.2,-43],[6.2,-48],[0,-48],[0,-53.315]];
async function route(points){for(const [x,z] of points)await walk(x,z,.16);}
const inspect=async actor=>{await act(actor.id);assert(await p.locator("#archiveCollate").isVisible());};
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},f);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await saved()).narrativeProgress.archiveIndex);
 if(!(await p.locator('#narrativePanel [data-open-narrative]').isVisible()))await p.locator("#missions").tap();await p.locator('#narrativePanel [data-open-narrative]').tap();
 const chapter=p.locator('details[data-chapter-id="y1_ch06"]');if(await chapter.getAttribute("open")===null)await chapter.locator("summary").tap();await p.locator('[data-campaign-focus="'+ARCHIVE_MISSION+'"]').tap();await p.locator("#narrativeClose").tap();if(await p.locator("#storyToggle").getAttribute("aria-expanded")==="true")await p.locator("#storyToggle").tap();await waitMovementReady(p);
 await route([[index.x,-8.6],[index.x,index.z]]);await act(index.id);assert.deepEqual((await saved()).narrativeProgress.archiveIndex,{version:1,copies:[],filed:false});steps.push("requested");await shot("01-indice-pedido");await close();
 await route(pathToLibrary);await walk(a.x,a.z,.15);await inspect(a);await p.locator("#archiveCollate").tap();assert.deepEqual((await saved()).narrativeProgress.archiveIndex.copies,[a.id]);steps.push("architect");await shot("02-cota-p03");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await saved()).narrativeProgress.archiveIndex.copies,[a.id]);
 await walk(other.x,other.z,.15);await inspect(other);await p.locator("#archiveCollate").tap();assert.match(await p.locator("#dialogText").innerText(),/não corresponde/);assert.deepEqual((await saved()).narrativeProgress.archiveIndex.copies,[a.id]);steps.push("wrong-copy-rejected");await close();
 await walk(bookB.x,bookB.z,.15);await inspect(bookB);await p.locator("#archiveCollate").tap();assert.deepEqual((await saved()).narrativeProgress.archiveIndex.copies,[a.id,bookB.id]);steps.push("guardian");await shot("03-cota-g02");await close();
 await route(pathToLibrary.slice().reverse());await walk(index.x,index.z,.15);await act(index.id);await p.locator("#archiveFile").tap();let final=await saved();assert(final.narrativeProgress.archiveIndex.filed);steps.push("filed");await shot("04-indice-concluido");await close();
 await act(index.id);assert.match(await p.locator("#dialogText").innerText(),/já foram conferidas/);await close();
 assert.deepEqual((await saved()).narrativeProgress.archiveIndex,final.narrativeProgress.archiveIndex);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 if(comparison){
  await act(index.id);await p.locator('[data-source-compare="start"]').tap();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,1);steps.push("comparison-start");await close();
  await route(pathToLibrary);await walk(a.x,a.z,.15);await act(a.id);await p.locator('[data-source-compare="authors"]').tap();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,1);await p.locator('[data-source-compare="architecture"]').tap();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,2);steps.push("comparison-architect");await shot("05-comparacao-P03");await close();
  await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,2);steps.push("comparison-restored");
  await walk(bookB.x,bookB.z,.15);await act(bookB.id);await p.locator('[data-source-compare="seal"]').tap();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,2);await p.locator('[data-source-compare="light"]').tap();assert.equal((await saved()).narrativeProgress.archiveIndex.comparison,3);steps.push("comparison-guardian");await shot("06-comparacao-G02");await close();
  await route(pathToLibrary.slice().reverse());await walk(index.x,index.z,.15);await act(index.id);await p.locator('[data-source-compare="bounded"]').tap();final=await saved();assert.equal(final.narrativeProgress.archiveIndex.comparison,4);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);steps.push("comparison-filed");await shot("07-comparacao-concluida");await close();
 }
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);
 await p.locator("#journeyButton").tap();const [dl]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await dl.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.archiveIndex,final.narrativeProgress.archiveIndex);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);await p.locator("#journey form button").tap();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ARCHIVE_INDEX_REAL_TOUCH_LIBRARY_WRONG_COPY_REJECTED_RELOAD_EXPORT_PASS",JSON.stringify({steps,moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
