import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {premiumCapture} from './premium-capture.mjs';
import {grantAcademicAccess,emptyAcademicAccess} from './src/academic-access.js';
import {SANCTUARY_ID} from './src/sanctuary-plan.js';
const url=process.env.AURORA_TEST_URL||'http://127.0.0.1:4198/',out=process.env.AURORA_CAPTURE_DIR||'/tmp/sanctuary-actual';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:1920,height:1080},hasTouch:true,isMobile:false}),p=await context.newPage(),errors=[],external=[],samples=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,housingWing:'masculina'};
base.academicAccess=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
await p.addInitScript(base=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-55.1}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(base));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},base);
const ready=room=>p.waitForFunction(room=>{let d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&!document.querySelector('#sceneTransition.is-active,dialog[open]')},room,{timeout:90000,polling:100});
const snap=async label=>{const s=await p.evaluate(()=>{const d=window.__auroraDebug;return {room:d.room,position:d.player.position.asArray(),district:d.getDistrictStatus(),camera:d.getCameraModeStatus(),telemetry:d.telemetry(),actor:d.getNearbyActor(),canvas:[document.querySelector('canvas').width,document.querySelector('canvas').height]};});samples.push({label,...s});console.log('SANCTUARY_SAMPLE',label,JSON.stringify(s));assert(s.telemetry.activeLights<=3&&s.telemetry.drawCalls<=150&&s.telemetry.estimatedSceneResourceMiB<=105);return s;};
const frames=async()=>{await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));};
const shot=async label=>{await frames();await snap(label);await premiumCapture(p,label);};
async function actor(id){await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000,polling:100});}
async function drive(x,z,tolerance=.65){const cdp=await context.newCDPSession(p);const r=await p.locator('#touch').boundingBox();if(!r)throw Error('missing visible joystick');const sx=r.x+r.width/2,sy=r.y+r.height/2,dispatch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});await dispatch('touchStart',[{x:sx,y:sy,id:1}]);try{for(let k=0;k<220;k++){const v=await p.evaluate(({x,z})=>{const d=window.__auroraDebug,c=d.camera,dx=x-d.player.position.x,dz=z-d.player.position.z,n=Math.hypot(dx,dz),fx=c.target.x-c.position.x,fz=c.target.z-c.position.z,f=Math.hypot(fx,fz);return {n,rx:(dx*fz-dz*fx)/(Math.max(n,.001)*f),ry:-(dx*fx+dz*fz)/(Math.max(n,.001)*f)};},{x,z});if(v.n<tolerance)return;await dispatch('touchMove',[{x:sx+v.rx*r.width*.38,y:sy+v.ry*r.height*.38,id:1}]);await p.waitForTimeout(180);}throw Error('could not reach '+x+','+z);}finally{await dispatch('touchEnd',[]);await cdp.detach();}}
try{
 await p.goto(url,{waitUntil:'domcontentloaded'});await ready('hall');await actor('sanctuary-hall-door');await shot('01-porta-central');await p.keyboard.press('e');
 await p.waitForFunction(()=>window.__auroraDebug?.getSanctuaryDiscoveryStatus()?.active,null,{timeout:30000});assert(await p.locator('#sanctuaryDiscovery').isVisible());
 const presentationPosition=await p.evaluate(()=>window.__auroraDebug.player.position.asArray());await premiumCapture(p,'01b-descoberta-cinematografica');
 await p.waitForFunction(()=>!window.__auroraDebug.getSanctuaryDiscoveryStatus()?.active,null,{timeout:20000});
 assert.deepEqual(await p.evaluate(()=>window.__auroraDebug.player.position.asArray()),presentationPosition);
 assert(await p.evaluate(()=>sessionStorage.getItem("aurora-presentation-sanctuary-seen-v1")==="1"));
 await ready(SANCTUARY_ID);await shot('02-vestibulo');
 // Real motion down all 18 treads.
 await drive(0,-8);let s=await snap('stair-descended');assert(Math.abs(s.position[1]+4.32)<.1);await shot('03-atrio-das-aguas');
 // Walk to the tree and around its roots, then through the gallery.
 await drive(0,-19);await p.keyboard.press('c');await p.waitForFunction(()=>{let s=window.__auroraDebug.getCameraModeStatus();return s.mode==='near'&&!s.transition&&s.lookUpAvailable;},null,{timeout:25000});await p.keyboard.press('u');await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().beta>2.25,null,{timeout:25000});await shot('03b-arvore-panorama-olhar');await p.keyboard.press('c');await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==='classic',null,{timeout:25000});await drive(0,-22);await shot('04-arvore-ancestral');
 await p.keyboard.press('c');await p.waitForFunction(()=>{let s=window.__auroraDebug.getCameraModeStatus();return s.mode==='near'&&!s.transition&&s.lookUpAvailable;},null,{timeout:25000});await p.keyboard.press('u');await p.waitForFunction(()=>{let s=window.__auroraDebug.getCameraModeStatus();return s.beta>2.25&&s.profile==='sanctuary-lower';},null,{timeout:25000});await shot('04b-copa-ancestral-olhar');await p.keyboard.press('c');await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==='classic',null,{timeout:25000});
 await drive(0,-26);
 await drive(3.2,-26);await drive(3.2,-35.4);await drive(0,-38);await drive(0,-50);await drive(0,-65.8);await shot('05-fundadores-classica');const closeZoom=await p.evaluate(()=>window.__auroraDebug.cameraFollowStatus().zoom);for(let i=0;i<4;i++)await p.keyboard.press('-');await p.waitForFunction(old=>window.__auroraDebug.cameraFollowStatus().zoom<old,closeZoom,{timeout:15000});await shot('05b-tres-fundadores-panorama');await p.keyboard.press('Home');await p.waitForFunction(()=>Math.abs(window.__auroraDebug.cameraFollowStatus().zoom-1)<.025,null,{timeout:15000});
 // Genuine movement persisted by the ordinary save loop, not a debug teleport.
 const old=await p.evaluate(()=>window.__auroraDebug.player.position.asArray());
 await p.reload({waitUntil:'domcontentloaded'});await ready(SANCTUARY_ID);s=await snap('restored-founder-gallery');assert(Math.hypot(s.position[0]-old[0],s.position[2]-old[2])<2.0);
 await p.keyboard.press('c');await p.waitForFunction(()=>{let d=window.__auroraDebug,s=d.getCameraModeStatus();return s.mode==='near'&&!s.transition&&d.camera.mode===0;},null,{timeout:25000});await shot('06-fundadores-terceira-pessoa');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('SANCTUARY_ENTRY_REAL_STAIRS_VALID_RESTORE_AND_CAMERA_PASS');
}finally{await writeFile(out+'/metrics.json',JSON.stringify({samples,errors,external},null,2));await browser.close();}
