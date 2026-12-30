// Real browser evidence for the floor-4 density slice, not concept imagery.
// Starts from an explicitly validated Year 1 gameplay checkpoint; subsequent
// movement, camera toggles, lesson access and locked-door probes are live.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from './src/academic-access.js';
import {academicPlan,academicBlocked,academicLocation} from './src/academic-sectors.js';
import {validatePortableJourney} from './src/journey.js';
import {waitMovementReady} from './movement-ready.mjs';
import {premiumCapture} from './premium-capture.mjs';
const sector='academic-floor-4';
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const access=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'});assert(access.changed);
const story={...base,academicAccess:access.progress,playerName:'Gabriel'},state=academicStateFromSave(story,wallet),plan=academicPlan(sector,state);
const locked=plan.rooms.filter(r=>r.locked);assert(locked.some(r=>r.id==='sala_de_encantamentos')&&locked.some(r=>r.id==='sala_de_transfiguracao'));
const url=process.env.AURORA_TEST_URL||process.env.AURORA_PREVIEW_URL||'http://127.0.0.1:4173',out=process.env.AURORA_CAPTURE_DIR||'/tmp/aurora-academic-density';
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS='1';
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const report={screenshots:[],walks:[],interactions:[],locked:[],errors:[],external:[],mode:'actual native landscape evidence captured in isolation; normal policy telemetry sampled before capture; no image scaling or debug position mutation'};
const waitNext=async(p,n=2)=>{const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(({frame,n})=>window.__auroraDebug.frameCount>=frame+n,{frame,n},{timeout:30000,polling:60});};
async function makePage(x,z){
 assert(!academicBlocked(sector,x,z,plan));const position={version:1,room:sector,x,z};
 assert(validatePortableJourney({format:'Aurora.1',records:[position,story,wallet,null,null]}));
 const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,acceptDownloads:true});const p=await ctx.newPage();
 p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});p.on('request',r=>{const u=r.url();if(!u.startsWith('blob:')&&!u.startsWith('data:')&&new URL(u).origin!==new URL(url).origin)report.external.push(u);});
 await p.addInitScript(({position,story,wallet})=>{if(localStorage.getItem('aurora-rpg-save-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify(position));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify(wallet));},{position,story,wallet});
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(s=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===s&&d.getSectorStatus().activeSectorId===s&&d.frameCount>8&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},sector,{timeout:90000,polling:100});
 await waitMovementReady(p);await p.locator('#renderCanvas').focus();await waitNext(p);return {ctx,p};
}
async function snapshot(p){return p.evaluate(()=>{const d=window.__auroraDebug,s=d.camera.getScene(),e=s.getEngine(),m=d.camera.getProjectionMatrix().m,canvas=e.getRenderingCanvas();return {room:d.room,player:d.player.position.asArray(),camera:d.camera.position.asArray(),target:d.camera.target.asArray(),mode:d.getCameraModeStatus(),nearby:d.getNearbyActor(),access:d.getAcademicAccess(),tele:d.telemetry(),visibility:document.visibilityState,viewport:[innerWidth,innerHeight],render:[e.getRenderWidth(),e.getRenderHeight()],canvasAspect:canvas.clientWidth/Math.max(1,canvas.clientHeight),projectionAspect:Math.abs(m[5]/m[0]),build:document.querySelector('#buildCommit')?.textContent,frame:d.frameCount};});}
function budget(s){assert.equal(s.visibility,'visible');assert(Number.isFinite(s.tele.drawCalls)&&s.tele.drawCalls<=150,JSON.stringify(s.tele));assert(s.tele.activeLights<=3,JSON.stringify(s.tele));assert(s.tele.estimatedSceneResourceMiB<=105,JSON.stringify(s.tele));assert.deepEqual(s.viewport,[1920,1080]);assert(s.render.every(Number.isFinite)&&s.render.every(n=>n>0));assert(Math.abs(s.projectionAspect/s.canvasAspect-1)<.035,'camera projection stretched '+JSON.stringify({canvas:s.canvasAspect,projection:s.projectionAspect}));}
async function capture(p,label){await waitNext(p);const s=await snapshot(p);budget(s);const path=out+'/'+label+'.png';await premiumCapture(p,label);report.screenshots.push({label,path,...s});return s;}
async function walkX(p,key,target){await waitMovementReady(p);const before=await snapshot(p),greater=target>before.player[0];await p.keyboard.down(key);try{
 await p.waitForFunction(key=>window.__auroraDebug.input.right===(key==='a'?-1:1),key,{timeout:5000});
 await p.waitForFunction(({target,greater})=>greater?window.__auroraDebug.player.position.x>=target:window.__auroraDebug.player.position.x<=target,{target,greater},{timeout:40000,polling:50});
 }finally{await p.keyboard.up(key);}const after=await snapshot(p);const dx=after.player[0]-before.player[0],dz=after.player[2]-before.player[2],fx=before.target[0]-before.camera[0],fz=before.target[2]-before.camera[2],length=Math.hypot(fx,fz);const cross=Math.abs((dx*fx+dz*fz)/length);report.walks.push({key,before:before.player,after:after.player,cameraRightCrossError:cross});assert(Math.abs(dx)>.5);assert(cross<.15,JSON.stringify({key,dx,dz,fx,fz,cross}));return after;}
const roomOf=a=>academicLocation(sector,a[0],a[2],plan).id;
async function setNear(p){await waitMovementReady(p);await p.locator('#renderCanvas').focus();await p.keyboard.press('c');await p.waitForFunction(()=>{const d=window.__auroraDebug,m=d.getCameraModeStatus();return m.mode==='near'&&!m.transition&&d.camera.mode===0;},null,{timeout:30000,polling:70});await waitNext(p);}
async function lesson(p,roomId,needsOrientation){
 const actor='academic-info-'+roomId;await p.waitForFunction(actor=>window.__auroraDebug.getNearbyActor()===actor,actor,{timeout:15000});await p.keyboard.press('e');
 if(needsOrientation){await p.waitForFunction(()=>document.querySelector('#dialogText')?.textContent.includes('Autorização de circulação concedida para Defesa'),null,{timeout:20000});await p.locator('#dialogClose').click();await waitMovementReady(p);await p.keyboard.press('e');}
 await p.locator('#lessonDialog').waitFor({state:'visible',timeout:20000});const heading=await p.locator('#lessonBody h3').innerText();assert(heading.trim());report.interactions.push({roomId,actor,heading});await p.locator('#lessonDialog button[aria-label="Fechar caderno de aulas"]').click();await waitMovementReady(p);
}
try{
 for(const room of [{id:'sala_de_magia_i',name:'magia-i',sign:-1,orientation:true},{id:'sala_de_demonstracoes',name:'demonstracoes',sign:1,orientation:false}]){
 const {ctx,p}=await makePage(room.sign*10.3,-8.6);try{
   const arrived=await walkX(p,room.sign<0?'d':'a',room.sign*11.65);assert.equal(roomOf(arrived.player),room.id);
   await lesson(p,room.id,room.orientation);
   const classic=await capture(p,room.name+'-classic-1920x1080');assert.equal(classic.mode.mode,'classic');assert.equal(roomOf(classic.player),room.id);
   await setNear(p);const near=await capture(p,room.name+'-third-person-1920x1080');assert.equal(near.mode.mode,'near');assert.equal(roomOf(near.player),room.id);
   assert(Math.hypot(near.player[0]-classic.player[0],near.player[2]-classic.player[2])<.1);
   // Real control response in the close camera, not a manually posed actor.
   await p.keyboard.down('w');try{await p.waitForFunction(before=>{const b=window.__auroraDebug.player.position;return Math.hypot(b.x-before[0],b.z-before[2])>.35;},near.player,{timeout:30000,polling:70});}finally{await p.keyboard.up('w');}
   const moved=await snapshot(p);assert.equal(roomOf(moved.player),room.id);report.walks.push({key:'w-near',before:near.player,after:moved.player});
 }finally{await ctx.close();}
 }
 const {ctx,p}=await makePage(0,-35);try{
 for(const [roomId,sign] of [['sala_de_encantamentos',-1],['sala_de_transfiguracao',1]]){
  const door=plan.doors.find(d=>d.roomId===roomId),r=plan.rooms.find(r=>r.id===roomId);assert(door.locked&&r.locked);assert(await p.evaluate(d=>window.__auroraDebug.getAcademicProbe(d.x,d.z).blocked,door));
  const nearDoor=await walkX(p,sign<0?'d':'a',sign*3.0);assert.equal(roomOf(nearDoor.player),'academic-corridor');
  // Attempt the denied crossing for twelve actual simulation callbacks.
  const frame=nearDoor.frame,key=sign<0?'d':'a';await p.keyboard.down(key);try{await p.waitForFunction(f=>window.__auroraDebug.frameCount>=f+12,frame,{timeout:35000,polling:70});}finally{await p.keyboard.up(key);}
  const stopped=await snapshot(p);assert.equal(roomOf(stopped.player),'academic-corridor');assert(Math.abs(stopped.player[0])<Math.abs(door.x));assert(!stopped.access.permanent.includes(roomId));
  const actor='academic-door-'+roomId;await p.waitForFunction(actor=>window.__auroraDebug.getNearbyActor()===actor,actor,{timeout:15000});await p.keyboard.press('e');await p.waitForFunction(()=>{const t=document.querySelector('#dialogText')?.textContent??'';return /selad|restrit|autoriz|ano/i.test(t)&&window.__auroraDebug.dialogOpen;},null,{timeout:15000});const denied=await p.locator('#dialogText').textContent();await p.locator('#dialogClose').click();await waitMovementReady(p);
  await setNear(p);const near=await capture(p,roomId+'-locked-door-third-person-1920x1080');assert.equal(roomOf(near.player),'academic-corridor');
  const notInside=a=>!locked.some(l=>a[0]>=l.minX&&a[0]<=l.maxX&&a[2]>=l.minZ&&a[2]<=l.maxZ);
  assert(notInside(near.camera)&&notInside(near.target),'camera position/target crossed sealed interior');report.locked.push({roomId,door,stopped:stopped.player,denied,camera:near.camera,target:near.target});
  await p.keyboard.press('c');await p.waitForFunction(()=>{const m=window.__auroraDebug.getCameraModeStatus();return m.mode==='classic'&&!m.transition;},null,{timeout:25000});
 }
 }finally{await ctx.close();}
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);console.log('ACADEMIC_DENSITY_REAL_YEAR1_WALK_LESSON_TWO_CAMERAS_LOCKED_DOORS_BUDGET_PASS',JSON.stringify(report));
}finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser.close();}
