import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
try {
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-41}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify({version:1,questStep:6,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(process.env.AURORA_TEST_URL||'http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&!a?.fatal&&d?.room==='hall'&&d.frameCount>3},{},{timeout:90000,polling:100});
 const sample=()=>p.evaluate(()=>['Lyra Monteverde','Cassian Alvar','Guardião da Casa Aurora'].map(n=>{const t=window.__auroraDebug.scene.getTransformNodeByName(n);return t?{name:n,x:t.position.x,y:t.position.y,z:t.position.z,visible:t.isEnabled()}:null}));
 const begin=await sample();assert(begin.every(Boolean));await p.waitForTimeout(2300);const end=await sample();assert(Math.hypot(begin[0].x-end[0].x,begin[0].z-end[0].z)>.2);assert(Math.hypot(begin[1].x-end[1].x,begin[1].z-end[1].z)>.2);assert(Math.abs(begin[2].y-end[2].y)>.005);
 assert.equal(begin[2].visible,false);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(17,0,-39.5);d.collider.position.set(17,.86,-39.5);d.camera.target.set(17,1.05,-39.5);});
 await p.waitForFunction(()=>window.__auroraDebug.scene.getTransformNodeByName('Guardião da Casa Aurora').isEnabled());
 assert.equal((await sample())[2].visible,true);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);d.camera.target.set(0,1.05,-10.8);});
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='exit');await p.locator('#touchInteract').tap();await p.waitForFunction(()=>window.__auroraDebug.room==='court');assert.deepEqual(await sample(),[null,null,null]);assert.deepEqual(errors,[]);console.log('CASTLE_LIFE_REAL_CHROMIUM_TOUCH_EXIT_PASS',JSON.stringify({begin,end}));
}finally{await b.close()}
