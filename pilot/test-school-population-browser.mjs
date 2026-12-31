import {readVisibleOverview} from "./test-paged-ui-helpers.mjs";
import assert from 'node:assert/strict';import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'hall',x:0,z:-40}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify({version:1,questStep:6,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(process.env.AURORA_TEST_URL||'http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug,s=d?.getPopulationStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a?.fatal&&d?.room==='hall'&&s?.active.length===8&&d.frameCount>8},{},{timeout:90000,polling:100});
 const sample=()=>p.evaluate(()=>{const d=window.__auroraDebug,s=d.getPopulationStatus(),drawn=d.scene.getActiveMeshes().data.slice(0,d.scene.getActiveMeshes().length).filter(m=>m.name.startsWith('População •')).map(m=>({name:m.name,instances:m.thinInstanceCount}));return {...s,drawn,render:d.telemetry()}});
 const begin=await sample();assert.equal(begin.students,192);assert.equal(begin.faculty,36);assert.equal(begin.active.length,8);assert(begin.active.some(x=>x.kind==='teacher'));assert.equal(begin.instances,40+begin.propInstances);assert.equal(begin.armInstances,16);assert(begin.active.some(x=>x.routine==="read"&&x.heldProp==="book"&&!x.moving));assert.equal(begin.active.filter(x=>x.routine==="converse").length,2);assert(begin.drawn.every(x=>x.instances>0));assert.equal(begin.drawn.reduce((s,m)=>s+m.instances,0),begin.instances);assert.equal(begin.batchMeshes,13);assert(begin.drawn.length<=13);assert(begin.render.drawCalls<=150&&begin.render.activeLights<=3&&begin.render.estimatedSceneResourceMiB<=105);
 await p.waitForTimeout(2200);const end=await sample();assert(end.active.some(x=>{const y=begin.active.find(p=>p.id===x.id);return y&&Math.hypot(x.x-y.x,x.z-y.z)>.15;}));
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-27.8,0,-40.5);d.collider.position.set(-27.8,.86,-40.5);d.camera.target.set(-27.8,1.05,-40.5);});
 await p.waitForFunction(()=>window.__auroraDebug?.getPopulationStatus?.().floatingTome?.enabled===true);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(17,0,-39.5);d.collider.position.set(17,.86,-39.5);d.camera.target.set(17,1.05,-39.5);});
 await p.waitForFunction(()=>window.__auroraDebug?.getPopulationStatus?.().ghost?.[0]?.enabled===true);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);d.camera.target.set(0,1.05,-10.8);});
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='exit');await p.locator('#touchInteract').tap();await p.waitForFunction(()=>window.__auroraDebug.room==='court');assert.equal(await p.evaluate(()=>window.__auroraDebug.getPopulationStatus()),null);assert.equal(await p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith('População •')).length),0);assert.deepEqual(errors,[]);
 console.log('SCHOOL_POPULATION_REAL_CHROMIUM_TOUCH_PASS',JSON.stringify({active:begin.active.length,roster:begin.students,faculty:begin.faculty,batches:begin.drawn,render:begin.render}));
 // Legitimate school morning: actual citizens circulate without advancing
 // the clock. Static/quest actors retain priority where they overlap.
 const morning=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});morning.on("pageerror",e=>errors.push(e.message));
 await morning.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-40}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
 });
 const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
 await morning.goto(url,{waitUntil:"domcontentloaded"});await morning.waitForFunction(()=>{const d=window.__auroraDebug;return d?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded&&d.getPopulationStatus()?.active.some(a=>a.kind==="student")&&!d.paused;},null,{timeout:90000});
 const candidates=await morning.evaluate(()=>window.__auroraDebug.getPopulationStatus().active.filter(a=>a.kind==="student"));
 assert(candidates.length>0,"The first playable morning must contain students");
 let matched=null;
 for(const c of candidates){
   const moved=await morning.evaluate(id=>{const d=window.__auroraDebug,a=d.getPopulationStatus().active.find(p=>p.id===id);if(!a)return false;
    const choices=[[a.x+.7,a.z],[a.x-.7,a.z],[a.x,a.z+.7],[a.x,a.z-.7]],target=choices.find(([x,z])=>!d.getHallProbe(x,z).blocked);
    if(!target)return false;d.player.position.set(target[0],0,target[1]);d.collider.position.set(target[0],.86,target[1]);d.camera.target.set(target[0],2.25,target[1]);return true;
   },c.id);if(!moved)continue;
   const frame=await morning.evaluate(()=>window.__auroraDebug.frameCount);await morning.waitForFunction(frame=>window.__auroraDebug.frameCount>=frame+2,frame);
   if(await morning.evaluate(id=>window.__auroraDebug.getNearbyActor()==="school-citizen-"+id,c.id)){matched=c;break;}
 }
 assert(matched,"No actual reachable social actor in the first morning");
 await morning.locator("#touchInteract").tap();
 await morning.waitForFunction(id=>window.__auroraDebug.getPopulationStatus().engaged===id,matched.id);
 assert((await morning.locator("#dialogText").innerText()).includes(matched.name));
 await morning.waitForFunction(id=>{const d=window.__auroraDebug,c=d.getPopulationStatus().active.find(x=>x.id===id);if(!c)return false;const target=Math.atan2(d.player.position.x-c.x,d.player.position.z-c.z);return !c.moving&&Math.abs(Math.atan2(Math.sin(c.yaw-target),Math.cos(c.yaw-target)))<.3;},matched.id,{timeout:15000});
 const saved=await morning.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));assert.deepEqual(saved.narrativeProgress.contacts.met,[matched.id]);assert.equal(saved.actionBlockIndex,0);
 await morning.locator("#dialogClose").tap();assert.equal(await morning.evaluate(()=>window.__auroraDebug.getPopulationStatus().engaged),null);
 await morning.locator("#compass").tap();assert((await readVisibleOverview(morning)).includes(matched.name));await morning.locator("#bookClose").tap();
 await morning.reload({waitUntil:"domcontentloaded"});await morning.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded);
 assert.deepEqual(await morning.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.contacts.met),[matched.id]);
 assert.deepEqual(errors,[]);console.log("REAL_MORNING_CITIZEN_TOUCH_FACE_DIALOGUE_GRIMOIRE_RELOAD_PASS",matched.name);
 await morning.close();
}finally{await b.close();}
