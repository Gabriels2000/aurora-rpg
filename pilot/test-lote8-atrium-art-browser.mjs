// Native one-frame art evidence, separate from the input-driven route test.
// A valid initial fixture fixes the protagonist; camera-only inspection poses
// are explicitly labelled, never represented as playable third-person mode.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {emptyAcademicAccess,grantAcademicAccess} from './src/academic-access.js';
import {premiumCapture} from './premium-capture.mjs';
import {waitMovementReady} from './movement-ready.mjs';
const url=process.env.AURORA_PREVIEW_URL||process.env.AURORA_TEST_URL||'http://127.0.0.1:4173';
const out=process.env.AURORA_CAPTURE_DIR||'atrium-native-art';process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS='1';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});const page=await context.newPage(),shots=[],errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true};
const a=grantAcademicAccess(emptyAcademicAccess(),base,{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'}),b=grantAcademicAccess(a.progress,base,{sectorId:'academic-floor-4',actorId:'academic-info-sala_de_magia_i'});assert(a.changed&&b.changed);
await page.addInitScript(({story})=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-47}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]}));},{story:{...base,academicAccess:b.progress}});
const status=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position;return {position:p.asArray(),room:d.room,build:document.querySelector('#buildCommit')?.textContent,geometry:d.getAtriumRuntimeStatus().geometry,telemetry:d.telemetry(),camera:{alpha:c.alpha,beta:c.beta,radius:c.radius,fov:c.fov,mode:c.mode,target:c.target.asArray(),position:c.position.asArray(),ortho:[c.orthoLeft,c.orthoRight,c.orthoBottom,c.orthoTop]}};});
async function capture(name,kind){const before=await status();await premiumCapture(page,name);const file=`${out}/${name}.png`,bytes=await readFile(file),meta=JSON.parse(await readFile(`${out}/${name}.json`,'utf8'));assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1920,1080]);assert.deepEqual([meta.render.width,meta.render.height,meta.render.dpr],[1920,1080,1]);assert(before.telemetry.activeLights<=3&&before.telemetry.estimatedSceneResourceMiB<=105&&(before.telemetry.drawCalls==null||before.telemetry.drawCalls<=150));assert.equal(before.room,'hall');assert(Math.hypot(before.position[0],before.position[2]+47)<.08&&before.position[1]===0);shots.push({name,kind,file,sha256:createHash('sha256').update(bytes).digest('hex'),...before,render:meta.render});console.log('ATRIUM_NATIVE_ART',JSON.stringify({name,kind,geometry:before.geometry.envelope??null,draws:before.telemetry.drawCalls,mib:before.telemetry.estimatedSceneResourceMiB}));}
async function inspect(name,pose){
 await page.evaluate(pose=>{const d=window.__auroraDebug,c=d.camera,s=d.scene;const original={alpha:c.alpha,beta:c.beta,radius:c.radius,mode:c.mode,fov:c.fov,minZ:c.minZ,upperBetaLimit:c.upperBetaLimit,lowerBetaLimit:c.lowerBetaLimit,target:c.target.clone(),ortho:[c.orthoLeft,c.orthoRight,c.orthoBottom,c.orthoTop]};
  const apply=()=>{c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.mode=pose.mode;c.lowerBetaLimit=.05;c.upperBetaLimit=3.08;c.alpha=pose.alpha;c.beta=pose.beta;c.radius=pose.radius;c.fov=pose.fov??.92;c.minZ=.10;c.target.set(...pose.target);if(pose.half){c.orthoTop=pose.half;c.orthoBottom=-pose.half;c.orthoLeft=-pose.half*1920/1080;c.orthoRight=pose.half*1920/1080;}c.getViewMatrix(true);};apply();window.__atriumInspection={original,observer:s.onBeforeRenderObservable.add(apply)};
 },pose);
 try{const frame=await page.evaluate(()=>window.__auroraDebug.frameCount);await page.waitForFunction(f=>window.__auroraDebug.frameCount>f+3,frame,{timeout:30000});await capture(name,'camera-only architectural inspection (not a gameplay mode)');}
 finally{await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,s=d.scene,r=window.__atriumInspection;s.onBeforeRenderObservable.remove(r.observer);for(const k of ['alpha','beta','radius','mode','fov','minZ','upperBetaLimit','lowerBetaLimit'])c[k]=r.original[k];c.target.copyFrom(r.original.target);[c.orthoLeft,c.orthoRight,c.orthoBottom,c.orthoTop]=r.original.ortho;c.getViewMatrix(true);delete window.__atriumInspection;});}
}
try{
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==='hall'&&d.frameCount>5;},undefined,{timeout:90000});await waitMovementReady(page);
 assert((await status()).geometry.envelope,'Enclosed atrium patch must be loaded');
 await capture('01-classic-gameplay','actual default isometric gameplay');
 await page.keyboard.press('v');await page.waitForFunction(()=>document.body.classList.contains('castle-panorama'),undefined,{timeout:30000});await capture('02-official-overview','actual in-game panorama');await page.keyboard.press('Escape');await waitMovementReady(page);
 // Orbit inspection framing resolved by the actual 3D renderer. Perspective
 // lower-floor view includes the existing player in the scene, but this pose
 // is not falsely claimed as the currently supported gameplay near-camera.
 await inspect('03-lower-perspective',{mode:0,alpha:Math.PI/2,beta:1.83,radius:11,target:[0,4.5,-52.5],fov:.94});
 await inspect('04-low-up-vault',{mode:0,alpha:Math.PI/2-.08,beta:2.33,radius:21,target:[0,17.6,-49.8],fov:1.08});
 await inspect('05-upper-gallery-overview',{mode:1,alpha:Math.PI/2-.62,beta:.99,radius:22,target:[0,17,-49.6],half:15.6});
 await inspect('06-stair-and-ironwork',{mode:1,alpha:Math.PI/2-.13,beta:1.36,radius:15,target:[9.6,4.0,-53.2],half:5.6});
 await inspect('07-stained-glass-and-masonry',{mode:1,alpha:Math.PI/2-.85,beta:1.36,radius:13,target:[-11.8,13.5,-49.9],half:5.2});
 if(process.env.AURORA_ATRIUM_WING_SHOTS==='1'){
  const wing=(await status()).geometry.envelope.wings;assert(wing?.levels===7&&wing.scenicOnly);
  await inspect('08-adjoining-wings-wide-overview',{mode:1,alpha:Math.PI/2-.10,beta:1.17,radius:30,target:[0,13.7,-47.7],half:30});
  await inspect('09-west-academic-wing',{mode:1,alpha:Math.PI/2-.10,beta:1.23,radius:18,target:[-27,11,-42.5],half:13.5});
  await inspect('10-east-academic-wing',{mode:1,alpha:Math.PI/2+.10,beta:1.23,radius:18,target:[27,11,-42.5],half:13.5});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('LOTE8_ATRIUM_NATIVE_VIEWS_PASS',shots.length);
}finally{await writeFile(`${out}/manifest.json`,JSON.stringify({shots,errors,external,method:'Actual native framebuffer; fixed valid initial fixture. No player relocation or permission change; inspection poses clearly separate from playable camera.',reference:'Original Gabriel visual reference; image is a visual target, not an exact matched gameplay screenshot.'},null,2));await context.close();await browser.close();}
