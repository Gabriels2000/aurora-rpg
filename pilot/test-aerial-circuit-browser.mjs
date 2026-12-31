// Native game input proof of the four-tower continuous circuit. Legal
// initial fixtures only; no debug movement, camera, collider or access writes.
import {premiumCapture} from './premium-capture.mjs';
import assert from 'node:assert/strict';import {mkdir,writeFile,readFile} from 'node:fs/promises';import {chromium} from 'playwright';import {waitMovementReady} from './movement-ready.mjs';import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from './src/academic-access.js';import {AERIAL_BRIDGE_ID as bridge,BRIDGE_SCENIC_LENGTH as length} from './src/aerial-bridge-geometry.js';import {academicStateFromSave} from './src/academic-access.js';import {canEnterCorujal} from './src/corujal.js';import {AERIAL_BRIDGES,canEnterAerialBridge} from './src/aerial-bridge.js';import {validatePortableJourney} from './src/journey.js';
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};let access=emptyAcademicAccess(),partial=null;for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed);access=r.progress;const state=academicStateFromSave({...base,academicAccess:access},wallet);if(canEnterCorujal(state)&&!canEnterAerialBridge(bridge,state))partial=access;}assert(partial);
const url=process.env.AURORA_PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.AURORA_CAPTURE_DIR||'aerial-circuit-evidence';await mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});let context,page;const frames=[],errors=[],external=[],nativeFrames=[];
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,y:p.y,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),telemetry:d.telemetry(),bridge:d.getAerialBridgeStatus()};});
async function ready(room){await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===r&&d.frameCount>5&&a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(page);}
async function open(story){const p={x:4.15,z:-7.5},packet={format:'Aurora.1',records:[{version:1,room:'messenger-tower',...p},story,wallet,{version:1,hp:100,maxHp:100},null]};validatePortableJourney(packet);context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});await page.addInitScript(records=>{if(localStorage.getItem('aurora-pilot-v1'))return;for(const [i,key] of ['aurora-pilot-v1','aurora-rpg-save-v1','aurora-rpg-economy-v1'].entries())localStorage.setItem(key,JSON.stringify(records[i]));},packet.records);await page.goto(url,{waitUntil:'domcontentloaded'});await ready('messenger-tower');await page.waitForFunction(()=>window.__auroraDebug.player.position.y>5.9);}
async function snap(label){const v=await read();assert(v.telemetry.activeLights<=3&&v.telemetry.estimatedSceneResourceMiB<=105&&(v.telemetry.drawCalls==null||v.telemetry.drawCalls<=150));frames.push({label,...v});await page.screenshot({path:`${out}/${label}.png`,timeout:90000});
 if(process.env.AURORA_NATIVE_SHOTS==='1'&&label.endsWith('-midpoint')){
   const original=page.viewportSize();try{await page.setViewportSize({width:1920,height:1080});await page.waitForFunction(()=>innerWidth===1920&&innerHeight===1080);await premiumCapture(page,label+'-1920');const meta=JSON.parse(await readFile(`${out}/${label}-1920.json`));assert.equal(meta.render.width,1920);assert.equal(meta.render.height,1080);nativeFrames.push({label,...meta});}finally{await page.setViewportSize(original);await waitMovementReady(page);}
 }
 return v;}
async function walk(x,z,{dest=null,denied=false,tolerance=.19}={}){await waitMovementReady(page);const cdp=await context.newCDPSession(page),r=await page.locator('#touch').boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});let best=Infinity,stalled=0,began=Date.now(),prior=await read(),origin=prior.room;await send('touchStart',[{x:cx,y:cy,id:1}]);try{while(Date.now()-began<100000){const q=await read();if(q.room!==origin){assert.equal(q.room,dest);return q;}const dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(!dest&&!denied&&dist<=tolerance)return q;
 if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>25&&denied)return q;else if(stalled>80)throw Error('route stalled '+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/Math.max(.001,dist),right=(dx*q.fz-dz*q.fx)/Math.max(.001,dist),amp=Math.min(.91,Math.max(.26,dist*.95+.18));await send('touchMove',[{x:cx+right*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(n=>window.__auroraDebug.frameCount>n,q.frame,{timeout:15000});const after=await read();if(after.room===origin)assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1);prior=after;}throw Error('route timeout');}finally{await send('touchEnd',[]);await cdp.detach();}}

// Read-only A* through the currently loaded tower. A portal is not another
// menu or teleport: the returned spawns and the next door must connect via
// actual collision clearance, with every waypoint traversed by the joystick.
async function pathTo(target){
 return page.evaluate(goal=>{
  const d=window.__auroraDebug,start={x:d.player.position.x,z:d.player.position.z},blocked=(x,z)=>d.getCollisionProbe(x,z).blocked;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clear=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.08));for(let i=0;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;};
  if(clear(start,goal))return [goal];
  const step=.20,key=(i,j)=>i+','+j,pt=(i,j)=>({x:i*step,z:j*step}),ix=Math.round(start.x/step),iz=Math.round(start.z/step),entry=[];
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const q=pt(ix+a,iz+b);if(clear(start,q))entry.push({i:ix+a,j:iz+b,p:q});}
  entry.sort((a,b)=>dist(start,a.p)-dist(start,b.p));if(!entry.length)throw Error('No legal grid entry');
  const q=[entry[0]],seen=new Set([key(q[0].i,q[0].j)]);let end=null;
  for(let i=0;i<q.length&&i<30000;i++){const a=q[i];if(dist(a.p,goal)<1&&clear(a.p,goal)){end=a;break;}for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a.i+di,z=a.j+dj,k=key(x,z),b=pt(x,z);if(seen.has(k)||!clear(a.p,b))continue;seen.add(k);q.push({i:x,j:z,p:b,prev:a});}}
  if(!end)throw Error('No physical tower path '+JSON.stringify({start,goal}));
  const route=[goal];for(let a=end;a;a=a.prev)route.unshift(a.p);const compact=[];let prev=start;while(route.length){let i=route.length-1;while(i>0&&!clear(prev,route[i]))i--;if(!clear(prev,route[i]))throw Error('Invalid compressed route');prev=route[i];compact.push(prev);route.splice(0,i+1);}return compact;
 },target);
}
async function go(target){for(const p of await pathTo(target))await walk(p.x,p.z,{tolerance:.12});}
const circuits=AERIAL_BRIDGES.filter(b=>b.status==='physical-kit-ready'),crossed=[];
try{
 assert.equal(circuits.length,4);
 await open({...base,academicAccess:access});
 for(const b of circuits){
  let at=await read();assert.equal(at.room,b.a.sector);assert.equal(canEnterAerialBridge(b.id,academicStateFromSave({...base,academicAccess:access},wallet)),true);
  await go({x:b.a.x,z:b.a.z});at=await read();assert(Math.hypot(at.x-b.a.x,at.z-b.a.z)<.22);
  const destination=b.a.axis==='x'?{x:b.a.wallX+b.a.normal*.12,z:b.a.wallZ}:{x:b.a.wallX,z:b.a.wallZ+b.a.normal*.12};
  await walk(destination.x,destination.z,{dest:b.id});await ready(b.id);
  let q=await read();assert(q.bridge.id===b.id&&q.bridge.stats.triangles===132&&q.x<0&&Math.abs(q.z)<.3);
  await walk(0,0);await snap(b.id+'-midpoint');
  await page.locator('#journeyButton').tap();const [download]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('#exportSave').tap()]);
  const file=validatePortableJourney(JSON.parse(await readFile(await download.path())));assert.equal(file.records[0].room,b.id);assert(Math.abs(file.records[0].x)<.5);assert.deepEqual(file.records[1].academicAccess,access);
  await page.locator('#journey form button').tap();await page.reload({waitUntil:'domcontentloaded'});await ready(b.id);q=await read();assert(Math.abs(q.x)<.5);
  await walk(b.length/2,0,{dest:b.b.sector});await ready(b.b.sector);q=await snap(b.id+'-arrival');
  assert(Math.hypot(q.x-b.b.x,q.z-b.b.z)<.35&&Math.abs(q.y-b.b.height)<.12&&q.bridge.lastDisposal);
  crossed.push({id:b.id,length:b.length,from:b.a.sector,to:b.b.sector,savedAtMidpoint:true,arrival:[q.x,q.y,q.z]});
 }
 assert.equal((await read()).room,'messenger-tower');assert.equal(crossed.length,4);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('FOUR_TOWER_CIRCUIT_CONTINUOUS_TOUCH_REAL_PORTALS_AND_MIDPOINT_SAVES_PASS',JSON.stringify(crossed));
}finally{await writeFile(`${out}/manifest.json`,JSON.stringify({crossed,frames,errors,external,nativeFrames},null,2));await context?.close().catch(()=>{});await browser.close();}
