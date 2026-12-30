import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {waitMovementReady} from './movement-ready.mjs';
import {HOUSE_PORTALS} from './src/house-portals.js';
import {premiumCapture} from './premium-capture.mjs';
const url=process.env.AURORA_PREVIEW_URL||'http://127.0.0.1:4192';
const out=process.env.AURORA_CAPTURE_DIR||'/tmp/aurora-house-shots';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[],external=[],samples=[],moves=[];
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on('dialog',d=>d.accept());
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-29.95}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify(wallet));},{story:base,wallet});
async function ready(room){await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>5;},room,{timeout:90000,polling:100});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),portals:d.getHousePortalStatus()};});
async function snap(label,photo=true){const s=await read();const t=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105&&(t.drawCalls==null||t.drawCalls<=150),JSON.stringify(t));samples.push({label,...s,telemetry:t});if(photo){await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(450);await premiumCapture(page,label);await page.setViewportSize({width:844,height:390});await page.waitForTimeout(300);}return s;}
async function touchWalk(x,z,{tolerance=.28,limit=120000}={}){
 await waitMovementReady(page);let prior=await read();const start=prior,cdp=await context.newCDPSession(page),r=await page.locator('#touch').boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});let frames=0,stalled=0,best=Infinity;const began=Date.now();
 await send('touchStart',[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-began<limit){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({input:'touch',from:start,to:q,target:[x,z],frames});return q;}
 if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>45)throw Error('touch route stalled '+JSON.stringify({target:[x,z],q,dist}));
 const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.28,dist*.7+.28));
 await send('touchMove',[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);
 await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
 const after=await read();assert(Math.abs(after.y-prior.y)<.95);assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1);prior=after;frames++;
 }throw Error('touch route timeout '+JSON.stringify({target:[x,z],position:await read()}));}
 finally{await send('touchEnd',[]);await cdp.detach();}
}
async function facade(portal){
 await snap(portal.house+'-entrada',false);
 // Back away through the actual joystick, then take a step toward the
 // threshold to face it. Record the wider normal camera without staging a
 // debug position, camera, wall, or hide-player modification.
 const southern=portal.house==='raizalta',side=portal.x>0?1:-1;
 const away=distance=>({x:southern?portal.x:portal.wallX-side*distance,z:southern?portal.wallZ+distance:portal.z});
 const far=away(4.9),view=away(4.2);await touchWalk(far.x,far.z);await touchWalk(view.x,view.z);
 await snap(portal.house+'-classica');
 await page.locator('#renderCanvas').focus();await page.keyboard.press('c');
 await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==='near'&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});
 await page.keyboard.press('-');await page.keyboard.press('-');
 // A normal drag turns the view just enough to reveal the entrance beside
 // the protagonist. Camera collisions remain active, including columns.
 const canvas=await page.locator('#renderCanvas').boundingBox(),cx=canvas.x+canvas.width*.50,cy=canvas.y+canvas.height*.50;
 await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+(southern?40:110),cy+50,{steps:8});await page.mouse.up();
 await page.waitForTimeout(1200);
 await snap(portal.house+'-terceira-pessoa');
 await page.keyboard.press('c');await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==='classic',undefined,{timeout:12000});
 await touchWalk(portal.x,portal.z);
}
async function actor(id){await page.waitForFunction(i=>window.__auroraDebug.getNearbyActor()===i,id,{timeout:25000});await page.locator('#touchInteract').tap();}
async function locked(portal){await touchWalk(portal.x,portal.z);await page.waitForFunction(i=>window.__auroraDebug.getNearbyActor()===i,portal.id,{timeout:25000});await facade(portal);await actor(portal.id);await page.locator('#dialogText').waitFor({state:'visible'});const msg=await page.locator('#dialogText').innerText();assert(msg.includes('senha válida'));assert.equal((await read()).room,'hall');assert((await read()).portals.geometry.doors.every(d=>d.progress===0));await page.locator('#dialogClose').tap();console.log('LOCKED_VISIBLE_AND_DENIED',portal.id,msg);}
try{
 await page.goto(url,{waitUntil:'domcontentloaded'});await ready('hall');
 console.log('START',await read());
 const own=HOUSE_PORTALS.find(a=>a.house==='aurora'),raiz=HOUSE_PORTALS.find(a=>a.house==='raizalta'),bruma=HOUSE_PORTALS.find(a=>a.house==='brumafria');
 await touchWalk(raiz.x,-28.6);await locked(raiz);
 await touchWalk(0,-29.95);await touchWalk(0,-44.6);await locked(bruma);
 await touchWalk(0,-44.6);await touchWalk(own.x,own.z);await page.waitForFunction(i=>window.__auroraDebug.getNearbyActor()===i,own.id,{timeout:25000});await facade(own);
 await actor(own.id);await ready(own.destination);assert.equal((await read()).portals.returnAnchor,own.id);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('aurora-pilot-v1')).residencePortalReturn),own.id);
 await page.reload({waitUntil:'domcontentloaded'});await ready(own.destination);assert.equal((await read()).portals.returnAnchor,own.id);
 await snap('aurora-interior',false);
 await touchWalk(0,7.3);await actor('residence-exit');await ready('hall');
 const q=await snap('aurora-retorno',false);assert(Math.hypot(q.x-own.x,q.z-own.z)<.06);assert.equal(q.portals.returnAnchor,null);
 await page.locator('#miniMapPanel').tap();await page.locator('#castleMap').waitFor({state:'visible'}); const legend=page.locator('#atlasHousePortalLegend');assert.equal(await legend.locator('li').count(),3);assert.equal(await legend.locator('[data-house-portal=aurora]').getAttribute('data-status'),'open');assert.equal(await legend.locator('[data-house-portal=brumafria]').getAttribute('data-status'),'sealed');assert.equal(await legend.locator('[data-house-portal=raizalta]').getAttribute('data-status'),'sealed');await page.setViewportSize({width:320,height:568});await page.waitForTimeout(400);await legend.scrollIntoViewIfNeeded();const compact=await page.evaluate(()=>{const d=document.getElementById('castleMap'),l=document.getElementById('atlasHousePortalLegend'),r=d.getBoundingClientRect(),lr=l.getBoundingClientRect();return {width:innerWidth,dialogInside:r.left>=-1&&r.right<=innerWidth+1,noHorizontalScroll:d.scrollWidth<=d.clientWidth+2,legendInside:lr.left>=r.left&&lr.right<=r.right+1,labels:[...l.children].map(c=>({text:c.textContent,status:c.dataset.status,visible:c.getBoundingClientRect().width>0}))};});assert(compact.width===320&&compact.dialogInside&&compact.noHorizontalScroll&&compact.legendInside&&compact.labels.every(l=>l.visible),JSON.stringify(compact));console.log('HOUSE_PORTALS_ATLAS_COMPACT_320_PASS',JSON.stringify(compact));await premiumCapture(page,'atlas-portais-320');
 await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(400);await page.locator('#atlasCanvas').scrollIntoViewIfNeeded();await premiumCapture(page,'atlas-portais');assert.equal((await read()).room,'hall');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('HOUSE_PORTALS_REAL_TOUCH_LOCKS_RELOAD_RETURN_PASS',JSON.stringify({moves:moves.length,samples:samples.map(x=>({label:x.label,x:x.x,z:x.z,actor:x.actor,room:x.room,draw:x.telemetry.drawCalls,mem:x.telemetry.estimatedSceneResourceMiB,lights:x.telemetry.activeLights}))}));
}finally{await writeFile(out+'/report.json',JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
