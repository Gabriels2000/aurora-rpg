import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,...((process.env.AURORA_CHROMIUM_PATH)?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const cdp=await page.context().newCDPSession(page),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
async function inputReady(){
 // A loaded room can still be inside its transition fade, which intentionally discards input.
 await page.waitForFunction(()=>{const d=window.__auroraDebug;return d&&!d.paused&&!d.dialogOpen&&document.getElementById('todayPanel').hidden&&!document.getElementById('sceneTransition').classList.contains('is-active')&&!document.querySelector('dialog[open]');},null,{timeout:15000});
}
async function ready(room){await page.waitForFunction(r=>window.__auroraDebug?.room===r&&window.__auroraDebug.frameCount>5&&!window.__auroraDebug.paused,room,{timeout:90000});await inputReady();}
async function roofVisible(visible){
 await page.waitForFunction(visible=>window.__auroraDebug.player.getScene().meshes.find(m=>m.name.includes('cobertura recortável'))?.isVisible===visible,visible,{timeout:15000});
}
async function walk(dx,dz,axis,limit,sign){
await inputReady();
const b=await page.locator('#touch').boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
const v=await page.evaluate(({dx,dz})=>{const c=window.__auroraDebug.camera, f=c.target.subtract(c.position);f.y=0;f.normalize();return{u:dx*f.z-dz*f.x,v:-dx*f.x-dz*f.z};},{dx,dz});
const q={x:c.x+v.u*b.width*.35,y:c.y+v.v*b.height*.35,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[c]});
try{await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[q]});await page.waitForFunction(()=>{const d=window.__auroraDebug;return d.activePointers.length===1&&Math.hypot(d.input.right,d.input.down)>.1;},null,{timeout:5000});await page.waitForFunction(({axis,limit,sign})=>(window.__auroraDebug.player.position[axis]-limit)*sign>=0,{axis,limit,sign},{timeout:45000});} finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
console.log('TOUCH WALK',dx,dz,await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z})));
}
try{
await page.addInitScript(()=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room:'court',x:9.5,z:10.85}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify({version:1,questStep:6,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}))});
await page.goto(process.env.GARDEN_TEST_URL||'http://127.0.0.1:4231');await ready('court');await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='garden-gate');await page.locator('#touchInteract').tap();await ready('garden');await roofVisible(true);
await walk(0,-1,'z',4.6,-1);await walk(1,0,'x',14.7,1);await walk(0,-1,'z',-1.4,-1);
await roofVisible(false);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='greenhouse-3');await page.locator('#touchInteract').tap();assert((await page.locator('#dialogText').innerText()).includes('Coleções'));await page.locator('#dialogClose').tap();
await walk(0,1,'z',4.4,1);await roofVisible(true);await walk(-1,0,'x',-14.7,-1);await walk(0,-1,'z',-1.4,-1);
await roofVisible(false);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='greenhouse-1');await page.locator('#touchInteract').tap();assert((await page.locator('#dialogText').innerText()).includes('Botânica'));await page.locator('#dialogClose').tap();
await walk(0,1,'z',4.4,1);await roofVisible(true);await walk(1,0,'x',-.2,1);await walk(0,-1,'z',-1.4,-1);
await roofVisible(false);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='greenhouse-2');await page.locator('#touchInteract').tap();assert((await page.locator('#dialogText').innerText()).includes('Ervas'));await page.locator('#dialogClose').tap();
await page.reload();await ready('garden');await roofVisible(false);assert(Math.abs(await page.evaluate(()=>window.__auroraDebug.player.position.x))<1);assert(await page.evaluate(()=>window.__auroraDebug.player.position.z)<-.8);
await walk(0,1,'z',5.6,1);await roofVisible(true);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==='garden-return');await page.locator('#touchInteract').tap();await ready('court');
assert.deepEqual(errors,[]);console.log('GARDEN_TOUCH_BOTH_BRIDGES_THREE_GREENHOUSES_INTERACTION_SAVE_RETURN_PASS');
}finally{await browser.close();}
