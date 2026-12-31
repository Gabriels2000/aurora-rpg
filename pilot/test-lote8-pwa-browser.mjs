import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url=process.env.AURORA_PREVIEW_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader'],...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
const page=await context.newPage(),errors=[],external=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message);});page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('CONSOLE',m.type(),m.text());});page.on('requestfailed',r=>console.log('REQUEST_FAILED',r.url(),r.failure()));page.on('request',r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=()=>page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.metadataLoaded&&a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.frameCount>8;},null,{timeout:120000});
try{await page.goto(url,{waitUntil:'domcontentloaded'});await ready();await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
 const manifest=await page.evaluate(()=>fetch('/manifest.webmanifest').then(r=>r.json()));assert.equal(manifest.display,'standalone');
 // The first online visit does not claim the explicit offline pack is ready.
 await page.locator('#technicalHudToggle').click();await page.locator('[data-settings-tab=display]').click();await page.getByRole('button',{name:'Preparar offline',exact:true}).waitFor();
 assert(await page.getByRole('button',{name:'Preparar offline',exact:true}).isEnabled());
 await page.getByRole('button',{name:'Preparar offline',exact:true}).click();await page.getByRole('button',{name:'Offline preparado',exact:true}).waitFor({timeout:120000});
 const packaged=await page.evaluate(async()=>{const m=await fetch('/offline-manifest.json').then(r=>r.json());const c=await caches.open('aurora-pwa-v1-'+m.version);return {expected:m.entries.length,found:(await Promise.all(m.entries.map(e=>c.match(e.url)))).filter(Boolean).length,bytes:m.packs[0].bytes};});assert.equal(packaged.expected,packaged.found);console.log('OFFLINE_PACK_VERIFIED',packaged);
 await page.locator('#technicalHudToggle').click();await page.keyboard.down('w');try{await page.waitForFunction(()=>window.__auroraDebug.getQuestStep()===1,null,{timeout:30000});}finally{await page.keyboard.up('w');}
 assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),1);
 await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'}); console.log('OFFLINE_RELOAD_HTML',await page.title(),await page.evaluate(()=>({controller:navigator.serviceWorker.controller?.scriptURL,build:document.querySelector('#buildCommit')?.textContent,body:document.body.innerText.slice(0,250)})));await ready();assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),1);assert.equal(await page.evaluate(()=>window.__auroraDebug.room),'court');
 const before=await page.evaluate(()=>window.__auroraDebug.player.position.asArray());await page.keyboard.down('s');try{await page.waitForFunction(before=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-before[0],p.z-before[2])>.45},before,{timeout:30000});}finally{await page.keyboard.up('s');}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('LOTE8_PWA_REAL_CHROMIUM_CACHE_OFFLINE_LOAD_SAVE_MOVEMENT_PASS',packaged);
}catch(e){console.log('PWA_DIAGNOSTIC',await page.evaluate(()=>({url:location.href,title:document.title,body:document.body.innerText.slice(0,1000),asset:window.__auroraAssetStatus?.(),frame:window.__auroraDebug?.frameCount,controller:navigator.serviceWorker.controller?.scriptURL})).catch(err=>String(err)));await page.screenshot({path:'/tmp/lote8-pwa-failure.png'}).catch(()=>{});throw e;}finally{await browser.close();}
