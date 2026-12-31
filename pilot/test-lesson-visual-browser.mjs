import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {premiumCapture} from './premium-capture.mjs';
import {LESSONS,emptyLessonProgress} from './src/lesson-engine.js';
import {applyLessonAction} from './test-lesson-gesture-actions.mjs';
import {emptyNarrativeProgress,narrativeFacts,guardianAction,applyResearchAction} from './src/narrative-engine.js';
import {emptyAcademicAccess,grantAcademicAccess} from './src/academic-access.js';
import {PRACTICE_STATIONS} from './src/practice-progress.js';
const out=process.env.AURORA_CAPTURE_DIR||'./artifacts/lesson-visual';process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS='1';
const url=process.env.AURORA_LESSON_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const errors=[],external=[],metrics={};
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:'aurora_page_guardian_secret',name:'Anotação da guardiã',quantity:1}]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'});assert(grant.changed);base.academicAccess=grant.progress;
const mastered=structuredClone(base);
for(const lesson of LESSONS.filter(l=>(l.subjectId==='magia'&&Number(l.id.split('_').at(-1))<=15)||l.id==='y1_historia_01'))for(const stage of lesson.stages)for(const id of stage.type==='dialogue'?['continue']:stage.type==='choice'?[stage.correct]:stage.order){const r=applyLessonAction(mastered.lessonProgress,lesson.id,{type:stage.type==='dialogue'?'continue':'select',id});assert(r.ok&&r.changed);mastered.lessonProgress=r.progress}
const mission=structuredClone(mastered);
for(const [type,choice] of [['interact'],['answer','provisional']]){const r=guardianAction(mission.narrativeProgress,narrativeFacts(mission,wallet),{actor:'portrait',type,choice});assert(r.changed);mission.narrativeProgress=r.progress}
for(const action of [{actor:'elowen',type:'interact'},{actor:'elowen',type:'answer',choice:'survey'},{actor:'research-medallion',type:'interact'},{actor:'research-medallion',type:'cast',spell:'lumen'},{actor:'research-medallion',type:'cast',spell:'clarus'}]){const r=applyResearchAction(mission.narrativeProgress,narrativeFacts(mission,wallet),action);assert(r.changed);mission.narrativeProgress=r.progress}
async function open(story,room,x,z){const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(!r.url().startsWith(url+'/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await p.addInitScript(({story,room,x,z,wallet})=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify({version:1,room,x,z}));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify(wallet));},{story,room,x,z,wallet});
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&!document.getElementById('sceneTransition').classList.contains('is-active')&&(room==='court'||d.getSectorStatus().loaded)},room,{timeout:90000});return {ctx,p};}
const snap=p=>p.evaluate(()=>{const d=window.__auroraDebug;return {room:d.room,position:d.player.position.asArray(),camera:d.getCameraModeStatus(),telemetry:d.telemetry()}});
const near=(p,id)=>p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});
async function camera(p){await p.keyboard.press('c');await p.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c.mode==='near'&&!c.transition},null,{timeout:20000})}
async function evidence(p,name){await premiumCapture(p,name);console.log('CAPTURE',name);}
try{
 // Start with lawful permission but no lesson learned. Enter Sala de Magia I, inspect physical classroom + real first exercise.
 const first=await open(base,'academic-floor-4',-12.15,-8.6);
 try{const p=first.p;await near(p,'academic-info-sala_de_magia_i');await camera(p);await evidence(p,'01-sala-magia-depois-terceira-pessoa');metrics.lesson=await snap(p);
 assert(metrics.lesson.telemetry.drawCalls<=150&&metrics.lesson.telemetry.activeLights<=3&&metrics.lesson.telemetry.estimatedSceneResourceMiB<=105);
 await p.keyboard.press('c');await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==='classic',null,{timeout:15000});await evidence(p,'02-sala-magia-depois-camera-classica');
 }finally{await first.ctx.close()}
 // A lawful checkpoint made by executing every actual lesson-engine action. The cast itself uses only gameplay UI.
 for(const station of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
  const live=await open(mastered,'academic-floor-4',station.approachX,station.z);
  try{const p=live.p;await near(p,station.id);await camera(p);if(station.spell==='aqua')await evidence(p,'03-aqua-antes');
  const before=await p.evaluate(()=>window.__auroraDebug.getPracticeStatus());await p.locator('#touchInteract').click();
  await playPracticeChallenge(p,station.spell,{touch:false});
  const castState=await p.evaluate(()=>({dialog:document.querySelector('#dialogText')?.textContent,fx:window.__auroraDebug.getCastPresentation(),practice:window.__auroraDebug.getPracticeStatus(),nearby:window.__auroraDebug.getNearbyActor()}));
  assert(castState.dialog.includes('Aplicação ambiental registrada'),JSON.stringify(castState));console.log('CAST',station.spell,JSON.stringify(castState));
  // Catch actual in-game effect state, render native frame; no artificial advancement.
  if(castState.fx?.active)await evidence(p,'04-'+station.spell+'-efeito');
  await p.waitForFunction(id=>window.__auroraDebug.getPracticeStatus().some(s=>s.id===id&&s.done&&s.casts===1),station.id,{timeout:20000});
  await p.locator('#dialogClose').click();await evidence(p,'05-'+station.spell+'-resposta');
  const after=await p.evaluate(()=>window.__auroraDebug.getPracticeStatus()),save=await p.evaluate(()=>JSON.parse(localStorage.getItem('aurora-rpg-save-v1')).narrativeProgress.spellPractice);
  assert(save.completed.includes(station.spell));const b=before.find(s=>s.id===station.id),a=after.find(s=>s.id===station.id);
  if(station.spell==='aqua')assert(a.waterLevel>b.waterLevel&&a.scale>b.scale);if(station.spell==='ventus')assert(a.rotation>b.rotation);if(station.spell==='motus')assert(a.x>b.x);if(station.spell==='flamma_minor')assert(a.indicatorLevel>b.indicatorLevel);
  const scene=await snap(p);assert(scene.telemetry.drawCalls<=150&&scene.telemetry.activeLights<=3&&scene.telemetry.estimatedSceneResourceMiB<=105);metrics[station.spell]={before:b,after:a,scene,castState,save};
  }finally{await live.ctx.close()}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('ACTUAL_GRAPHICS_MISSION_PRACTICE_REVIEW_AUDIT_PASS');
}finally{await writeFile(out+'/audit-metrics.json',JSON.stringify({metrics,errors,external},null,2));await browser.close()}
