import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",out=process.env.ARRIVAL_CAPTURES||"court-extension-evidence";await mkdir(out,{recursive:true});
const samples=[],errors=[],external=[];
const options={viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true};
async function open(seed=null){const ctx=await browser.newContext(options),p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});if(seed)await p.addInitScript(seed=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [key,value] of Object.entries(seed))localStorage.setItem(key,JSON.stringify(value));},seed);await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"court");return {ctx,p};}
async function ready(p,room){await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&!document.querySelector("#sceneTransition")?.classList.contains("is-active");},room,{timeout:90000,polling:100});}
async function sample(p,label){const state=await p.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return {room:d.room,x:p.x,z:p.z,camera:d.cameraFollowStatus(),ext:d.getArrivalExtensionStatus(),asset:window.__auroraAssetStatus(),map:window.__auroraMiniMapStatus(),telemetry:d.telemetry(),location:document.querySelector("#miniMapCoords").textContent};});samples.push({label,...state});console.log("ARRIVAL_SAMPLE",label,Math.round(state.z*100)/100,state.ext.active);assert(state.asset.courtyardTriangles>=40000&&state.asset.courtyardTriangles<=60000&&state.asset.courtyardDrawCalls<=25);assert.equal(state.map.anchorCount,9);assert(state.ext.triangles<=12000&&state.ext.groups<=6);assert(state.telemetry.activeLights<=3&&state.telemetry.estimatedSceneResourceMiB<=105&&(state.telemetry.drawCalls==null||state.telemetry.drawCalls<=150));return state;}
async function shot(p,name){await p.screenshot({path:out+"/"+name+".png"});}
async function touchDrive(ctx,p,x,z,{blocked=false}={}){
 const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),sx=r.x+r.width/2,sy=r.y+r.height/2;
 const v=await p.evaluate(({x,z})=>{const d=window.__auroraDebug,cam=d.camera,px=d.player.position.x,pz=d.player.position.z,dx=x-px,dz=z-pz,n=Math.hypot(dx,dz),fx=cam.target.x-cam.position.x,fz=cam.target.z-cam.position.z,f=Math.hypot(fx,fz);return {start:[px,pz],rx:(dx*fz-dz*fx)/(n*f),ry:-(dx*fx+dz*fz)/(n*f)};},{x,z});
 const dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});await dispatch("touchStart",[{x:sx,y:sy,id:1}]);
 try{await dispatch("touchMove",[{x:sx+v.rx*r.width*.38,y:sy+v.ry*r.width*.38,id:1}]);
  await p.waitForFunction(()=>{const i=window.__auroraDebug.input;return Math.hypot(i.right,i.down)>.4},undefined,{timeout:15000});
  if(blocked)await p.waitForFunction(()=>window.__auroraDebug.lastMovement?.blocked?.z===true,undefined,{timeout:35000,polling:100});
  else await p.waitForFunction(({x,z})=>{const q=window.__auroraDebug.player.position;return Math.hypot(q.x-x,q.z-z)<.55;},{x,z},{timeout:120000,polling:50});
 }finally{await dispatch("touchEnd",[]);await cdp.detach();}
}
try{
 const first=await open({"aurora-pilot-v1":{version:1,room:"court",x:0,z:10}}),{ctx,p}=first;
 const base=await sample(p,"old-spawn");assert(Math.abs(base.x)<.1&&Math.abs(base.z-10)<.1);assert.equal(base.ext.active,0);await shot(p,"01-old-spawn");
 await touchDrive(ctx,p,7.55,11);await sample(p,"east-entrance");
 await touchDrive(ctx,p,7.55,17.3);const approach=await sample(p,"past-old-carriage");assert(approach.z>16.8);await shot(p,"02-physical-connection");
 const probes=await p.evaluate(()=>{const d=window.__auroraDebug;return [d.getCollisionProbe(0,15),d.getCollisionProbe(5.9,13.7),d.getCollisionProbe(10.5,20.5),d.getCollisionProbe(0,58.7),d.getCollisionProbe(7.55,15.5)];});assert(probes.slice(0,4).every(x=>x.blocked)&&!probes[4].blocked,JSON.stringify(probes));
 await touchDrive(ctx,p,0,22.5);await sample(p,"alameda");
 await touchDrive(ctx,p,0,33);const pavilion=await sample(p,"pavilions");assert.equal(pavilion.ext.active,2);await shot(p,"03-alameda-mobile");
 await touchDrive(ctx,p,0,49.5);const terrace=await sample(p,"terrace");assert(terrace.z>49&&terrace.camera.bounds.maxZ===58.4);assert(terrace.location.includes("Terraço"));await shot(p,"04-terrace-mobile");
 await p.locator("#miniMapPanel").tap();await p.locator("#castleMap").waitFor({state:"visible"});assert((await p.locator("#castleMapLocation").innerText()).includes("Terraço"));await shot(p,"05-expanded-atlas");await p.locator("#closeCastleMap").tap();
 // Actual movement hits the solid new landscape planter instead of walking through.
 await touchDrive(ctx,p,0,53.3);await touchDrive(ctx,p,0,56.5,{blocked:true});const stop=await sample(p,"planter-collision");assert(stop.z<54&&stop.z>53);
 // User-facing journey export and subsequent reload preserve the real new position.
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await download.path(),data=JSON.parse(await readFile(file,"utf8"));assert.equal(data.format,"Aurora.1");assert.equal(data.records[0].room,"court");assert(Math.hypot(data.records[0].x-stop.x,data.records[0].z-stop.z)<.1);
 await p.reload({waitUntil:"domcontentloaded"});await ready(p,"court");const restored=await sample(p,"reload-south");assert(Math.hypot(restored.x-stop.x,restored.z-stop.z)<.1);assert.equal(restored.ext.active,2);
 // Real portable import on a second fresh browser; existing schema unchanged.
 const second=await open();await second.p.locator("#journeyButton").tap();second.p.on("dialog",d=>d.accept());await Promise.all([second.p.waitForEvent("domcontentloaded"),second.p.locator("#saveFile").setInputFiles(file)]);await ready(second.p,"court");const imported=await sample(second.p,"portable-import");assert(Math.hypot(imported.x-stop.x,imported.z-stop.z)<.1);await second.ctx.close();
 // Return physically to old courtyard, streaming far and near chunks out.
 await touchDrive(ctx,p,0,19.4);const farGone=await sample(p,"far-unloaded");assert.equal(farGone.ext.active,1);assert(farGone.ext.disposed.terrace>=1);
 await touchDrive(ctx,p,7.55,17.3);await touchDrive(ctx,p,7.55,11);await touchDrive(ctx,p,0,10);await touchDrive(ctx,p,0,2.4);const north=await sample(p,"old-court-restored");assert.equal(north.ext.active,0);assert(north.ext.disposed.approach>=1);await shot(p,"06-original-court-return");
 // Controlled art-only overview, full southern geometry with live camera.
 await p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,e=s.getEngine(),c=d.camera;d.player.position.set(0,0,39);d.collider.position.set(0,.86,39);const lock=()=>{if(Math.abs(e.getHardwareScalingLevel()-1/.8)>.001)e.setHardwareScalingLevel(1/.8);c.alpha=-Math.PI/2+.16;c.beta=1.05;c.target.set(0,2.2,35);const h=24,a=e.getRenderWidth()/e.getRenderHeight();c.orthoTop=h;c.orthoBottom=-h;c.orthoLeft=-h*a;c.orthoRight=h*a;};lock();s.onBeforeRenderObservable.add(lock);});
 await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>window.__auroraDebug.getArrivalExtensionStatus()?.active===2&&window.__auroraDebug.telemetry().effectiveDpr>.7);await p.waitForTimeout(1800);await shot(p,"07-south-overview");
 await ctx.close();
 // Authorized interior transition must dispose the landscape, not simply hide it.
 const seeds={"aurora-pilot-v1":{version:1,room:"court",x:0,z:12},"aurora-rpg-save-v1":{version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},"aurora-rpg-economy-v1":{version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]}};
 const auth=await open(seeds);assert.equal((await sample(auth.p,"authorized-court")).ext.active,1);
 await auth.p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);});await auth.p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="portal");await auth.p.locator("#touchInteract").tap();await ready(auth.p,"hall");const hall=await sample(auth.p,"hall-unloaded");assert.equal(hall.ext.active,0);assert(hall.ext.disposed.approach>=1);assert.equal(await auth.p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Alameda ·")).length),0);await auth.ctx.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ARRIVAL_EXTENSION_REAL_TOUCH_CONNECTION_COLLISION_SAVE_ATLAS_UNLOAD_PASS",JSON.stringify(samples.map(s=>({label:s.label,z:+s.z.toFixed(2),chunks:s.ext.active,triangles:s.ext.triangles,draws:s.telemetry.drawCalls,lights:s.telemetry.activeLights,mib:s.telemetry.estimatedSceneResourceMiB}))));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
