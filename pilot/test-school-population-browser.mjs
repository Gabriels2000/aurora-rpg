import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-40}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify({version:1,questStep:6,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(process.env.AURORA_TEST_URL||'http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug,s=d?.getPopulationStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a?.fatal&&d?.room==='hall'&&s?.active.length===8&&d.frameCount>8},{},{timeout:90000,polling:100});
 const sample=()=>p.evaluate(()=>{const d=window.__auroraDebug,s=d.getPopulationStatus(),drawn=d.scene.getActiveMeshes().data.slice(0,d.scene.getActiveMeshes().length).filter(m=>m.name.startsWith('População •')).map(m=>({name:m.name,instances:m.thinInstanceCount}));return {...s,drawn,render:d.telemetry()}});
 const begin=await sample();assert.equal(begin.students,192);assert.equal(begin.faculty,36);assert.equal(begin.active.length,8);assert(begin.active.some(x=>x.kind==='teacher'));assert.equal(begin.instances,24);assert(begin.drawn.every(x=>x.instances>0));assert.equal(begin.drawn.reduce((s,m)=>s+m.instances,0),24);assert(begin.drawn.length<=5);
 await p.waitForTimeout(2200);const end=await sample();assert(end.active.some(x=>{const y=begin.active.find(p=>p.id===x.id);return y&&Math.hypot(x.x-y.x,x.z-y.z)>.15;}));
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-27.8,0,-40.5);d.collider.position.set(-27.8,.86,-40.5);d.camera.target.set(-27.8,1.05,-40.5);});
 await p.waitForFunction(()=>window.__auroraDebug?.getPopulationStatus?.().floatingTome?.enabled===true);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(17,0,-39.5);d.collider.position.set(17,.86,-39.5);d.camera.target.set(17,1.05,-39.5);});
 await p.waitForFunction(()=>window.__auroraDebug?.getPopulationStatus?.().ghost?.[0]?.enabled===true);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);d.camera.target.set(0,1.05,-10.8);});
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='exit');await p.locator('#touchInteract').tap();await p.waitForFunction(()=>window.__auroraDebug.room==='court');assert.equal(await p.evaluate(()=>window.__auroraDebug.getPopulationStatus()),null);assert.equal(await p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith('População •')).length),0);assert.deepEqual(errors,[]);
 console.log('SCHOOL_POPULATION_REAL_CHROMIUM_TOUCH_PASS',JSON.stringify({active:begin.active.length,roster:begin.students,faculty:begin.faculty,batches:begin.drawn,render:begin.render}));
}finally{await b.close();}
