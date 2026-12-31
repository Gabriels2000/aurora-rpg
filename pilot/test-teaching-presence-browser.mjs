import {openLessonCard} from "./test-paged-ui-helpers.mjs";
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {waitMovementReady} from './movement-ready.mjs';
import {premiumCapture} from './premium-capture.mjs';
import {tapLessonAction} from './lesson-test-actions.mjs';
import {herbologyStory,herbologyAccess} from './test-herbology-practice-fixture.mjs';
import {validatePortableJourney} from './src/journey.js';
import {calendarAction} from './src/lote8-calendar.js';
const url=process.env.AURORA_TEST_URL||'http://127.0.0.1:4173/',out=process.env.AURORA_CAPTURE_DIR||'teaching-presence-evidence';await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS='1';
let story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:{version:1,records:{}}};const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:'garden',x:-15,z:-2.5};delete story.prepared;
for(let step=0;step<100&&!(story.actionDay===9&&story.actionBlockIndex===4);step++){const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?'rest':'next-period',expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:'residence-aurora',actor:'residence-rest'});assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};}
assert.equal(story.actionDay,9);assert.equal(story.actionBlockIndex,4);
assert(validatePortableJourney({format:'Aurora.1',records:[position,story,wallet,null,null]}));
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const ctx=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);const errors=[],external=[],samples=[],approachTrace=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(!r.url().startsWith('blob:')&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),population:d.getPopulationStatus(),save:JSON.parse(localStorage.getItem('aurora-rpg-save-v1')),telemetry:d.telemetry()};});
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem('aurora-pilot-v1'))return;localStorage.setItem('aurora-pilot-v1',JSON.stringify(position));localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(story));localStorage.setItem('aurora-rpg-economy-v1',JSON.stringify(wallet));},{story,wallet,position});
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>{const d=window.__auroraDebug;return d?.room==='garden'&&window.__auroraAssetStatus?.().metadataLoaded&&d.getPopulationStatus()?.active.some(a=>a.id==='faculty-lysandra-florent');},null,{timeout:90000});await waitMovementReady(p);
 const initial=await read(),teacher=initial.population.active.find(a=>a.id==='faculty-lysandra-florent');assert(teacher.routine==='demonstrate'&&teacher.roomId==='greenhouse-1'&&teacher.subject==='Herbologia');samples.push({stage:'teacher-in-classroom',...initial});assert(initial.actor!=='school-citizen-faculty-lysandra-florent');
 // The first attempt is from a distance via the public notebook. It must
 // offer only directions, even though a teacher is in this sector.
 await p.locator('#todayToggle').tap();await p.locator('[data-today-scope=lessons]').tap();await p.locator('#lessonOpen').tap();
 await openLessonCard(p,'y1_herbologia_01','tap');
 assert(await p.locator('[data-lesson-attendance=notebook]').isVisible());
 assert.equal(await p.locator('[data-lesson-action=continue]').count(),0);
 assert.equal(await p.locator('[data-lesson-action=route-to-teacher]').count(),1);
 assert.deepEqual((await read()).save.lessonProgress,initial.save.lessonProgress);
 samples.push({stage:'notebook-no-advance',...(await read())});
 await p.locator('#lessonDialog [data-lesson-action=route-to-teacher]').tap();await waitMovementReady(p);
 await p.locator('#todayToggle').tap();assert.match(await p.locator('#todayClasses').innerText(),/Herbologia · Lysandra Florent · Estufa de Botânica/);await p.locator('#todayClose').tap();await waitMovementReady(p);
 // Keep the endpoint clear of the teacher's .69m body collider and the
 // greenhouse's 2.1m sign radius. The old (-15,-4.67) endpoint sat inside
 // the body collider and left only ~.11m along the center line where the
 // teacher (rather than greenhouse sign) was the contextual actor.
 const actorId='school-citizen-faculty-lysandra-florent',target={x:-14.4,z:-4.45};
 const box=await p.locator('#touch').boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2,r=Math.min(box.width,box.height)*.38,send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const movementRead=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();const t=d.getPopulationStatus().active.find(a=>a.id==='faculty-lysandra-florent');return {x:q.x,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),teacher:t?{x:t.x,z:t.z,routine:t.routine,roomId:t.roomId,subject:t.subject}:null,input:d.input,pointers:d.activePointers,owner:d.touchOwnership,lastFrame:d.lastFrame,lastMovement:d.lastMovement,pointerEvent:d.lastPointerEvent,room:d.room};});
 const record=(stage,q)=>{const sample={stage,...q,distanceToWaypoint:Math.hypot(target.x-q.x,target.z-q.z),distanceToTeacher:q.teacher?Math.hypot(q.teacher.x-q.x,q.teacher.z-q.z):null};approachTrace.push(sample);return sample;};
 const nextFrame=async q=>{await p.waitForFunction(n=>window.__auroraDebug.frameCount>n,q.frame,{timeout:15000});return movementRead();};
 let previous=await movementRead(),reached=null;
 record('before-touch',previous);
 await send('touchStart',[{x:cx,y:cy,id:1}]);
 try{
   const until=Date.now()+90000;
   while(Date.now()<until){
     const q=await movementRead(),dx=target.x-q.x,dz=target.z-q.z,dist=Math.hypot(dx,dz);
     record('approach',q);
     if(q.actor===actorId&&dist<.12){reached=record('reached-while-held',q);break;}
     const forward=(dx*q.fx+dz*q.fz)/Math.max(.001,dist),right=(dx*q.fz-dz*q.fx)/Math.max(.001,dist),amp=Math.min(.70,Math.max(.15,dist*.65+.10));
     await send('touchMove',[{x:cx+right*r*amp,y:cy-forward*r*amp,id:1}]);
     const next=await nextFrame(q);
     assert(Math.hypot(next.x-previous.x,next.z-previous.z)<=.28*Math.max(1,next.frame-previous.frame)+.08);
     previous=next;
   }
   assert(reached,'Touch approach never reached the real teacher and safe waypoint');
   // Real thumb return to the stick origin, before lifting the pointer.
   // This explicitly checks that the input has stopped and that the teacher
   // remains the legitimate contextual actor; it cannot grant interaction.
   await send('touchMove',[{x:cx,y:cy,id:1}]);
   let neutral=await movementRead();record('neutral-requested',neutral);
   neutral=await nextFrame(neutral);record('neutral-frame-1',neutral);
   neutral=await nextFrame(neutral);record('neutral-frame-2',neutral);
   assert(Math.hypot(neutral.input.right,neutral.input.down)<.001,'Real joystick did not return to zero');
   assert.equal(neutral.actor,actorId,'Teacher actor lost during neutral stabilization');
 }finally{
   record('before-touch-end',await movementRead());await send('touchEnd',[]);record('after-touch-end',await movementRead());
 }
 const released=await movementRead(),frame1=await nextFrame(released),frame2=await nextFrame(frame1);
 record('released-frame-1',frame1);record('released-frame-2',frame2);
 assert.equal(frame2.owner.owner,null);assert.equal(frame2.pointers.length,0);
 assert(Math.hypot(frame2.input.right,frame2.input.down)<.001,'Touch release left residual input');
 assert(Math.hypot(frame2.x-frame1.x,frame2.z-frame1.z)<.001,'Player moving with released touch');
 assert.equal(frame2.actor,actorId,'Teacher actor lost after actual release');
 const arrived=await read();assert.equal(arrived.actor,actorId);samples.push({stage:'physical-walk-to-teacher',...arrived});
 await p.setViewportSize({width:1920,height:1080});await waitMovementReady(p);await p.locator('#touchInteract').tap();assert.match(await p.locator('#dialogText').innerText(),/Lysandra Florent/);assert.equal(await p.locator('#scheduledLessonStart').getAttribute('data-lesson-id'),'y1_herbologia_01');await premiumCapture(p,'lysandra-physical-meeting');
 await p.locator('#scheduledLessonStart').tap();await p.locator('[data-lesson-attendance=present]').waitFor({timeout:15000});assert.match(await p.locator('.lesson-teacher').innerText(),/Lysandra Florent/);assert.match(await p.locator('[data-lesson-attendance=present]').innerText(),/Estufa de Botânica/);await premiumCapture(p,'herbology-lesson-with-lysandra');
 assert.equal((await read()).population.engaged,'faculty-lysandra-florent');
 // Observe the same real click/cancel event after the existing handler, not
 // after the asynchronously queued native close event.
 await p.evaluate(()=>{
   const d=document.getElementById('lessonDialog');
   window.__lessonReleaseSamples=[];
   const sample=(type)=>{const a=window.__auroraDebug;window.__lessonReleaseSamples.push({type,open:d.open,engaged:a.getPopulationStatus().engaged,pose:a.residencePose?.active??null,owner:a.touchOwnership,position:{x:a.player.position.x,z:a.player.position.z}});};
   d.addEventListener('click',e=>{if(e.target.closest('header .lesson-close'))sample('click');});
   d.addEventListener('cancel',()=>sample('cancel'));
 });
 await tapLessonAction(p,'continue');const after=await read();assert.equal(after.save.lessonProgress.records.y1_herbologia_01.stage,1);assert.deepEqual(after.save.academicAccess,initial.save.academicAccess);assert.equal(after.save.actionBlockIndex,4);samples.push({stage:'real-authored-lesson-stage',...after});
 await p.locator('#lessonDialog .lesson-close').first().tap();const immediate=await p.evaluate(()=>window.__lessonReleaseSamples.at(-1));assert(immediate);assert.equal(immediate.open,false);assert.equal(immediate.engaged,null);assert.equal(immediate.pose,null);assert.deepEqual(immediate.position,{x:after.x,z:after.z});samples.push({stage:'synchronous-close',...immediate});await p.setViewportSize({width:844,height:390});await waitMovementReady(p);await p.locator('#todayToggle').tap();await p.locator('[data-today-scope=lessons]').tap();await p.locator('#lessonOpen').tap();await openLessonCard(p,'[data-lesson-id=y1_herbologia_01]',"tap");assert(await p.locator('[data-lesson-attendance=notebook]').isVisible());
 assert.equal(await p.locator('[data-lesson-action=continue]').count(),0);
 assert.equal((await read()).save.lessonProgress.records.y1_herbologia_01.stage,1);
 await p.locator('#lessonDialog .lesson-close').first().tap();await p.locator('#todayClose').tap();await waitMovementReady(p);
 await p.locator('#touchInteract').tap();assert.match(await p.locator('#scheduledLessonStart').innerText(),/Retomar aula presencial/);
 await p.locator('#scheduledLessonStart').tap();await p.locator('[data-lesson-attendance=present]').waitFor();
 await tapLessonAction(p,'continue');assert.equal((await read()).save.lessonProgress.records.y1_herbologia_01.stage,2);
 samples.push({stage:'teacher-resume',...(await read())});
 assert.equal((await read()).population.engaged,'faculty-lysandra-florent');
 await p.keyboard.press('Escape');const escape=await p.evaluate(()=>window.__lessonReleaseSamples.at(-1));assert(escape);assert.equal(escape.type,'cancel');assert.equal(escape.open,false);assert.equal(escape.engaged,null);assert.equal(escape.pose,null);assert.equal((await read()).save.lessonProgress.records.y1_herbologia_01.stage,2);
 samples.push({stage:'synchronous-escape',...escape});
 await waitMovementReady(p);
 assert(after.telemetry.activeLights<=3&&after.telemetry.drawCalls<=150&&after.telemetry.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('REAL_SCHEDULED_LYSANDRA_TOUCH_APPROACH_TEACHER_DIALOGUE_AND_AUTHORED_LESSON_NO_GRANT_PASS');
}finally{await writeFile(out+'/report.json',JSON.stringify({samples,approachTrace,errors,external},null,2));await browser.close();}
