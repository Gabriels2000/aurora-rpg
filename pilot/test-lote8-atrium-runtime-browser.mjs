// Actual input-driven first vertical route. Debug interface is read-only for
// observations/telemetry; no position, collider, height or camera mutation.
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {waitMovementReady} from './movement-ready.mjs';
import {emptyAcademicAccess,grantAcademicAccess} from './src/academic-access.js';
import {ATRIUM_BRIDGE,ATRIUM_UPPER_FLIGHTS,atriumSpineId} from './src/lote8-vertical-nav.js';
import {ATRIUM_FIRST_DOOR,ATRIUM_BACKUP_FALLBACK} from './src/lote8-atrium-runtime.js';
const url=process.env.AURORA_PREVIEW_URL||process.env.AURORA_TEST_URL||'http://127.0.0.1:4173';
const out=process.env.AURORA_ATRIUM_ARTIFACTS||'atrium-runtime-evidence';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[],external=[],samples=[],moves=[];
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,temporusBonded:true};
const wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const orientation=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'});assert(orientation.changed);
const defense=grantAcademicAccess(orientation.progress,{...base,prepared:true},{sectorId:'academic-floor-4',actorId:'academic-info-sala_de_magia_i'});assert(defense.changed);
let high=defense.progress;for(const [sectorId,actorId] of [['garden','greenhouse-1'],['academic-floor-6','academic-info-biblioteca_central'],['academic-floor-7','academic-info-atelie_de_runas_e_artes']]){const r=grantAcademicAccess(high,{...base,prepared:true},{sectorId,actorId});assert(r.changed);high=r.progress;}
const authorized={...base,academicAccess:process.env.AURORA_ATRIUM_ALL_LEVELS==='1'?high:defense.progress},locked={...base,academicAccess:orientation.progress};
async function ready(page,room){await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>5;},room,{timeout:90000,polling:100});await waitMovementReady(page);const frame=await page.evaluate(()=>window.__auroraDebug.frameCount);await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,frame,{timeout:30000});}
async function open(fixture=null,position=null){const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on('dialog',d=>d.accept());
 if(fixture)await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',...position}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify(wallet));},{story:fixture,wallet,position});
 await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page,fixture?'hall':'court');return {context,page};}
const read=page=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),...d.getAtriumRuntimeStatus()};});
async function snapshot(page,label,shot=true){const s=await page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return {x:p.x,y:p.y,z:p.z,room:d.room,actor:d.getNearbyActor(),colliderY:d.collider.position.y,vertical:d.getAtriumRuntimeStatus(),telemetry:d.telemetry(),pet:d.getTemporusStatus(),access:d.getAcademicAccess()};});assert(Math.abs(s.colliderY-s.y-.86)<.002);assert(s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105&&(s.telemetry.drawCalls==null||s.telemetry.drawCalls<=150));if(s.vertical.surfaceId)assert(!s.pet.follower?.visible,'Companion cannot use the ground height on a stacked surface');samples.push({label,...s});if(shot)await page.screenshot({path:`${out}/${label}.png`,timeout:90000});return s;}
// Closed-loop analog joystick. Every step follows actual Input.dispatchTouchEvent,
// with steering in the real camera basis. No movement monkey patch or coordinates
// written after the initial fixture. Narrow stair lanes require analog precision.
async function touchWalk(context,page,x,z,{tolerance=.14,limit=100000}={}){
 await waitMovementReady(page);let prior=await read(page);const start=prior,cdp=await context.newCDPSession(page),r=await page.locator('#touch').boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});let frames=0,stalled=0,best=Infinity;const began=Date.now();
 await send('touchStart',[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-began<limit){const q=await read(page),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({input:'touch',from:start,to:q,target:[x,z],frames});return q;}
  if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>80)throw Error('touch route stalled '+JSON.stringify({target:[x,z],q,dist}));
  // Joystick radius and deadzone belong to the actual input layer. Scale
  // gently as we approach, so a slow software renderer cannot overshoot lanes.
  const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
  await send('touchMove',[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
  await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
  const after=await read(page);assert(Math.abs(after.y-prior.y)<.95,'Unexpected vertical jump');assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1,'Unexpected horizontal jump');prior=after;frames++;
 }throw Error('touch route timeout '+JSON.stringify({target:[x,z],position:await read(page)}));}
 finally{await send('touchEnd',[]);await cdp.detach();}
}
async function keyboardWalk(page,x,z){await waitMovementReady(page);let keys=new Set(),frames=0,best=Infinity,stalled=0,start=await read(page),began=Date.now();try{while(Date.now()-began<70000){const q=await read(page),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=.23){moves.push({input:'keyboard',from:start,to:q,target:[x,z],frames});return q;}if(d<best-.02){best=d;stalled=0;}else if(++stalled>70)throw Error('keyboard stalled '+JSON.stringify({q,x,z}));const f=dx*q.fx+dz*q.fz,r=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(f),Math.abs(r)),next=new Set();if(Math.abs(f)>=m*.45)next.add(f>0?'w':'s');if(Math.abs(r)>=m*.45)next.add(r>0?'d':'a');for(const k of keys)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!keys.has(k))await page.keyboard.down(k);keys=next;await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000});frames++;}throw Error('keyboard timeout');}finally{for(const k of keys)await page.keyboard.up(k);}}
async function interact(page,id,room){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});await page.locator('#touchInteract').tap();await ready(page,room);}
const guideProof=[];
const guidance=process.env.AURORA_ATRIUM_GUIDANCE==='1';
async function guideTo(page,sector){if(!guidance)return;await page.locator('#miniMapPanel').tap();await page.locator('#atlasSectorPicker').selectOption(sector);assert(await page.locator('#atlasGuideSector').isEnabled());await page.locator('#atlasGuideSector').tap();await waitMovementReady(page);}
async function verifyGuide(page,sector,label){if(!guidance)return;await page.waitForFunction(sector=>{const d=window.__auroraDebug,g=d.getVerticalGuideStatus();return g?.room==='hall'&&g?.target===sector&&g.path.length>0&&Math.abs(g.path[0].y-d.player.position.y)<.15;},sector,{timeout:15000});const proof=await page.evaluate(()=>({guide:window.__auroraDebug.getVerticalGuideStatus(),text:document.getElementById('objectiveDirection').textContent,position:window.__auroraDebug.player.position.asArray()}));assert(proof.guide.path.every(p=>Number.isFinite(p.y)));assert.match(proof.text,/Escadaria|patamar|nível|Ponte|Acesso próximo|Descer|Patamar|subir|descer/);guideProof.push({label,...proof});}
let context,page;
try{
 // Locked route: valid registration and first orientation, but not Defense
 // permission. Press the actual rightward input at the real east landing.
 ({context,page}=await open(locked,{x:8.73,z:-55.35}));assert(!(await read(page)).firstRouteOpen);
 const q0=await read(page),direction=q0.fz<0?'a':'d';await page.keyboard.down(direction);try{const frame=q0.frame;await page.waitForFunction(f=>window.__auroraDebug.frameCount>=f+12,frame,{timeout:30000});}finally{await page.keyboard.up(direction);}
 const sealed=await snapshot(page,'01-sealed-bridge');assert(!sealed.vertical.surfaceId&&sealed.x<9.59);await context.close();
 ({context,page}=await open(authorized,{x:7.7,z:-48.4}));assert((await read(page)).firstRouteOpen);assert.equal((await read(page)).y,0);
 await guideTo(page,"academic-floor-8");await verifyGuide(page,"academic-floor-8","from-ground");
 await keyboardWalk(page,7.7,-51.4);await touchWalk(context,page,7.7,-55.35);const east=await snapshot(page,'02-legacy-east-landing');assert(Math.abs(east.y-2.86)<.04&&!east.vertical.surfaceId);await verifyGuide(page,"academic-floor-8","east-landing");
 await touchWalk(context,page,11.34,-55.35);assert.equal((await read(page)).surfaceId,ATRIUM_BRIDGE.id);
 await touchWalk(context,page,11.34,-54.4);assert.equal((await read(page)).surfaceId,atriumSpineId(2));
 await touchWalk(context,page,11.34,-52.2);let middle=await snapshot(page,'03-first-flight');assert.equal(middle.vertical.surfaceId,ATRIUM_UPPER_FLIGHTS[0].lower.id);assert(middle.y>2.86&&middle.y<4.49);await verifyGuide(page,"academic-floor-8","middle-flight");
 // Real UI export while stopped on a tread and real document reload.
 await page.locator('#journeyButton').tap();const [download]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('#exportSave').tap()]);const file=await download.path();const bytes=await readFile(file),backup=JSON.parse(bytes);assert.equal(backup.format,'Aurora.1');assert.equal(backup.records[0].x,ATRIUM_BACKUP_FALLBACK.x);assert.equal(backup.records[0].atrium.surfaceId,middle.vertical.surfaceId);
 await page.locator('#journey form button').tap();await page.reload({waitUntil:'domcontentloaded'});await ready(page,'hall');const reloaded=await snapshot(page,'04-reload-on-flight');assert.equal(reloaded.vertical.surfaceId,middle.vertical.surfaceId);assert(Math.hypot(reloaded.x-middle.x,reloaded.z-middle.z)<.15&&Math.abs(reloaded.y-middle.y)<.10);await context.close();
 // Fresh context imports the real exported file: no scripted position restore.
 ({context,page}=await open());await page.locator('#journeyButton').tap();await Promise.all([page.waitForEvent('domcontentloaded'),page.locator('#saveFile').setInputFiles({name:'atrium-transfer.json',mimeType:'application/json',buffer:bytes})]);await ready(page,'hall');const imported=await snapshot(page,'05-portable-import');assert.equal(imported.vertical.surfaceId,middle.vertical.surfaceId);assert(Math.hypot(imported.x-middle.x,imported.z-middle.z)<.15&&Math.abs(imported.y-middle.y)<.10);
 await touchWalk(context,page,11.34,-50.34);assert.equal((await read(page)).surfaceId,ATRIUM_UPPER_FLIGHTS[0].landing.id);await snapshot(page,'06-half-landing');
 await touchWalk(context,page,12.87,-50.34);await touchWalk(context,page,12.87,-54.40);const third=await snapshot(page,'07-level-three-gallery');assert.equal(third.vertical.surfaceId,atriumSpineId(3));assert(Math.abs(third.y-6.12)<.04);
 await touchWalk(context,page,12.12,-55.4);await interact(page,ATRIUM_FIRST_DOOR.id,'academic-floor-3');assert((await read(page)).returnFromPhysical);await snapshot(page,'08-authorized-sector-three');
 // Walk to the actual academic return actor, without any debug position.
 await touchWalk(context,page,-2.25,5.6,{tolerance:.21});await interact(page,'academic-return','hall');const returned=await snapshot(page,'09-return-upper-gallery');assert.equal(returned.vertical.surfaceId,atriumSpineId(3));assert.equal(returned.y,6.12);await guideTo(page,"academic-floor-8");await verifyGuide(page,"academic-floor-8","third-gallery");
 if(process.env.AURORA_ATRIUM_ALL_LEVELS==='1'){
  for(let n=3;n<=7;n++){
   await touchWalk(context,page,11.34,-55.4);await touchWalk(context,page,11.34,-54.4);await touchWalk(context,page,11.34,-50.34);assert.equal((await read(page)).surfaceId,ATRIUM_UPPER_FLIGHTS[n-2].landing.id);
   await touchWalk(context,page,12.87,-50.34);await touchWalk(context,page,12.87,-54.4);const upper=await snapshot(page,`upper-level-${n+1}`,false);assert.equal(upper.vertical.surfaceId,atriumSpineId(n+1));await verifyGuide(page,"academic-floor-8","upper-"+(n+1));
  }
  const peak=await snapshot(page,'level-eight-gallery');assert(Math.abs(peak.y-22.92)<.04);await guideTo(page,"academic-floor-2");await verifyGuide(page,"academic-floor-2","descent-from-eight");
  await page.locator('#journeyButton').tap();const [highDownload]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('#exportSave').tap()]);const highBytes=await readFile(await highDownload.path());assert.equal(JSON.parse(highBytes).records[0].atriumHigh.surfaceId,atriumSpineId(8));await page.locator('#journey form button').tap();await page.reload({waitUntil:'domcontentloaded'});await ready(page,'hall');assert.equal((await read(page)).surfaceId,atriumSpineId(8));
  // Guide selection is session UI state, not a saved permission. Select it
  // again after verifying the persisted physical position.
  await guideTo(page,'academic-floor-2');await verifyGuide(page,'academic-floor-2','reload-descent');
  for(let n=7;n>=3;n--){await touchWalk(context,page,12.87,-54.4);await touchWalk(context,page,12.87,-50.34);await touchWalk(context,page,11.34,-50.34);await touchWalk(context,page,11.34,-54.4);assert.equal((await read(page)).surfaceId,atriumSpineId(n));await verifyGuide(page,"academic-floor-2","descending-"+n);if(n>3)await touchWalk(context,page,12.87,-54.4);}
 }
 await touchWalk(context,page,12.87,-54.4);await touchWalk(context,page,12.87,-50.34);await touchWalk(context,page,11.34,-50.34);await touchWalk(context,page,11.34,-54.4);await touchWalk(context,page,11.34,-55.35);await touchWalk(context,page,8.5,-55.35);assert(!(await read(page)).surfaceId);
 await touchWalk(context,page,7.7,-55.35);await touchWalk(context,page,7.7,-48.4);const bottom=await snapshot(page,'10-return-ground');assert(!bottom.vertical.surfaceId&&bottom.y<.05);assert.deepEqual(bottom.access.events,authorized.academicAccess.events);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('LOTE8_ATRIUM_REAL_INPUT_BRIDGE_ASCENT_RETURN_RELOAD_PORTABLE_BUDGET_PASS',JSON.stringify(samples.map(s=>({label:s.label,y:s.y,surface:s.vertical.surfaceId,draws:s.telemetry.drawCalls,lights:s.telemetry.activeLights,mib:s.telemetry.estimatedSceneResourceMiB}))));
}finally{await writeFile(`${out}/metrics.json`,JSON.stringify({samples,moves,guideProof,errors,external},null,2));await context?.close().catch(()=>{});await browser.close();}
