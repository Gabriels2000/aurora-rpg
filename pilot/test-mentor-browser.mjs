import {finishArrivalLumen} from "./arrival-lumen-test-actions.mjs";
import assert from 'node:assert/strict';import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
const move=async(id,x,z)=>{await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);},{x,z});await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});};
const interact=async(id,x,z)=>{await move(id,x,z);await page.locator('#touchInteract').tap();await page.locator('#dialogClose').tap();};
try{
 await page.goto(process.env.AURORA_TEST_URL||'http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&!window.__auroraAssetStatus?.().fatal&&window.__auroraDebug?.frameCount>5,undefined,{timeout:90000});
 const a=await page.evaluate(()=>window.__auroraAssetStatus());assert(a.courtyardTriangles<=60000&&a.courtyardDrawCalls<=25);assert.equal(a.mentorDaisAudit.status,"removed");assert.equal(a.mentorDaisAudit.removed,216);assert.equal(a.mentorDaisAudit.retained,324);assert.equal(a.mentorDaisAudit.partial,0);
 assert.equal(await page.evaluate(()=>window.__auroraDebug.getCollisionProbe(0,-1.5).obstacleId),'elowen');
 assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),0);
 await interact('portal',0,-10.8);assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),1);
 await interact('elowen',0,.15);assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),2);
 await interact('mural',8.6,-.2);assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),3);
 await move("elowen",0,.15);await page.locator("#touchInteract").tap();await finishArrivalLumen(page);await page.locator("#dialogClose").tap();assert.equal(await page.evaluate(()=>window.__auroraDebug.getQuestStep()),4);
 assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('aurora-rpg-save-v1')).spellUnlocked));
 assert.deepEqual(errors,[]);console.log('MENTOR_CANON_COLLISION_TOUCH_ROUTE_AND_BUDGET_PASS',JSON.stringify({triangles:a.courtyardTriangles,groups:a.courtyardDrawCalls}));
}finally{await browser.close();}
