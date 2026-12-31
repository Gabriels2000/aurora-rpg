// Structural test checkpoints only: legal calendar and access events are
// replayed in Node to establish each class's starting fixture. These are not
// evidence of completing the whole route/year. The live teacher encounter,
// movement, attendance, lesson actions and save/reload below use actual UI.
import assert from "node:assert/strict";
import {LESSONS} from "./src/lesson-engine.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {academicStateFromSave,grantAcademicAccess} from "./src/academic-access.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {gardenBlocked,gardenLocation} from "./src/greenhouse-garden.js";
import {schoolClock,academicPopulationRoutes,YEAR1_TEACHING_SITES,GARDEN_TEACHING_ROUTES} from "./src/school-population.js";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
const initialized=new WeakSet();
const snapshot=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const tap=async p=>{await p.locator("#touchInteract").tap();};
const waitRoom=async(p,room)=>p.waitForFunction(r=>window.__auroraDebug?.room===r&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraAssetStatus?.().fatal,room,{timeout:90000});
async function closeMenus(p){
 for(const sel of ["#lessonDialog[open] header button","#book[open] #bookClose","#dialogClose","#todayClose"]){
  const visible=p.locator(sel);
  if(await visible.count()&&await visible.first().isVisible())await visible.first().click();
 }
}
const orient=[["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"],["garden","greenhouse-1"],["academic-floor-6","academic-info-biblioteca_central"],["academic-floor-7","academic-info-atelie_de_runas_e_artes"]];
export function teachingCheckpoint(story,wallet,lesson){
 const site=YEAR1_TEACHING_SITES.find(s=>s.teacher===lesson.teacher&&s.subject===lesson.discipline);assert(site,lesson.id);
 let updated={...story},access=story.academicAccess;
 // Reproduce the canonical grants with the existing engine, never hand-edit
 // permanent permissions. These fixtures do not represent player-earned grants.
 for(const [sectorId,actorId] of orient)access=grantAcademicAccess(access,{...updated,prepared:true},{sectorId,actorId}).progress;
 updated.academicAccess=access;
 const prior=JSON.stringify(updated.lessonProgress);
 for(let n=0;schoolClock(updated).subject!==site.subject;n++){
  assert(n<100,"Couldn't reach scheduled class "+lesson.id);
  const period=updated.actionBlockIndex,result=calendarAction(updated,wallet,{type:period>=11?"rest":"next-period",expectedDay:updated.actionDay,expectedPeriod:period,ownBed:true,room:"residence-"+updated.selectedHouse.toLowerCase(),actor:"residence-rest"});assert(result.ok,result.message);
  updated={...updated,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};
 }
 assert.equal(prior,JSON.stringify(updated.lessonProgress));
 const garden=site.sector==="garden",plan=garden?null:academicPlan(site.sector,academicStateFromSave(updated,wallet)),blocked=garden?gardenBlocked:(x,z)=>academicBlocked(site.sector,x,z,plan),loc=(x,z)=>garden?gardenLocation(x,z):academicLocation(site.sector,x,z,plan);
 const route=(garden?GARDEN_TEACHING_ROUTES:academicPopulationRoutes(plan,blocked)).find(r=>r.roomId===site.room&&r.teachingSubject===site.subject);assert(route);
 let start;
 for(const radius of [2.5,2.0,1.8]) for(let n=0;n<32&&!start;n++){
  const angle=n*Math.PI/16,x=route.idle.x+radius*Math.cos(angle),z=route.idle.z+radius*Math.sin(angle);
  const clear=Array.from({length:13},(_,i)=>i/12).every(t=>!blocked(x+(route.idle.x-x)*t,z+(route.idle.z-z)*t));
  if(clear&&loc(x,z).id===site.room)start={version:1,room:site.sector,x,z};
 }
 assert(start,"No safe physical approach fixture "+site.subject);
 assert(validatePortableJourney({format:"Aurora.1",records:[start,updated,wallet,null,null]}),"Fixture is not a valid portable journey");
 return {site,story:updated,position:start};
}
// A scheduled actor can be outside the renderer's active 18m population
// radius. Derive a walkable approach from the real teaching anchor, not an
// actor injected into the live scene. This helper is test-only.
export function teacherVisibilityRoute(start,anchor,blocked,radius=11){
 const step=.5,cell=p=>[Math.round(p.x/step),Math.round(p.z/step)],point=q=>({x:q[0]*step,z:q[1]*step}),key=q=>q.join(",");
 const clear=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
 if(Math.hypot(start.x-anchor.x,start.z-anchor.z)<=radius)return [];
 const origin=cell(start),candidates=[];for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const q=[origin[0]+dx,origin[1]+dz];if(clear(start,point(q)))candidates.push(q);}
 candidates.sort((a,b)=>Math.hypot(a[0]-origin[0],a[1]-origin[1])-Math.hypot(b[0]-origin[0],b[1]-origin[1]));
 const first=candidates[0];assert(first,"No legal grid entry for teacher approach");const queue=[first],prior=new Map([[key(first),null]]);let goal;
 for(let i=0;i<queue.length&&i<45000;i++){
  const q=queue[i],p=point(q);if(Math.hypot(p.x-anchor.x,p.z-anchor.z)<=radius){goal=q;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[q[0]+dx,q[1]+dz],k=key(n);if(!prior.has(k)&&clear(p,point(n))){prior.set(k,q);queue.push(n);}}
 }
 assert(goal,"No physical approach to the scheduled teacher");const route=[];for(let q=goal;q;q=prior.get(key(q)))route.unshift(point(q));const result=[];let last=start;
 while(route.length){let i=route.length-1;while(i>0&&!clear(last,route[i]))i--;last=route[i];result.push(last);route.splice(0,i+1);}return result;
}
export async function walkToTeacher(p,site) {
 const get=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,dir=d.camera.target.subtract(d.camera.position);dir.y=0;dir.normalize();return {x:pos.x,z:pos.z,fx:dir.x,fz:dir.z,frame:d.frameCount,near:d.getNearbyActor(),active:d.getPopulationStatus()?.active??[]};});
 let read=await get(),teacher=read.active.find(a=>a.kind==="teacher"&&a.name===site.teacher);
 let distance=0,frames=0;
 if(!teacher){
  const story=await snapshot(p),wallet=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")));
  assert.equal(schoolClock(story).subject,site.subject,"Teacher is not scheduled now; no synthetic time change");
  const garden=site.sector==="garden",plan=garden?null:academicPlan(site.sector,academicStateFromSave(story,wallet)),blocked=garden?gardenBlocked:(x,z)=>academicBlocked(site.sector,x,z,plan);
  const route=(garden?GARDEN_TEACHING_ROUTES:academicPopulationRoutes(plan,blocked)).find(r=>r.roomId===site.room&&r.teachingSubject===site.subject);assert(route?.idle,"Missing canonical teaching anchor");
  assert(Math.hypot(read.x-route.idle.x,read.z-route.idle.z)>=18,"Teacher absent inside the active range; investigate runtime");
  const waypoints=teacherVisibilityRoute(read,route.idle,blocked,2.5);
  for(const target of waypoints){
   let stalled=0,best=Infinity;
   for(let n=0;n<500;n++){
    const a=await get();teacher=a.active.find(t=>t.kind==="teacher"&&t.name===site.teacher);if(teacher&&a.near==="school-citizen-"+teacher.id)return {distance,frames};
    const dx=target.x-a.x,dz=target.z-a.z,d=Math.hypot(dx,dz);if(d<.18)break;
    if(d<best-.015){best=d;stalled=0;}else if(++stalled>45)throw Error("Blocked physical approach to teacher: "+JSON.stringify({target,x:a.x,z:a.z}));
    const forward=(dx*a.fx+dz*a.fz)/d,right=(dx*a.fz-dz*a.fx)/d;
    const keys=[];if(Math.abs(forward)>.4)keys.push(forward>0?"ArrowUp":"ArrowDown");if(Math.abs(right)>.4)keys.push(right>0?"ArrowRight":"ArrowLeft");assert(keys.length);
    for(const key of keys)await p.keyboard.down(key);
    try{await p.waitForFunction(frame=>window.__auroraDebug.frameCount>=frame+2,a.frame,{timeout:15000});}finally{for(const key of keys)await p.keyboard.up(key);}
    const b=await get(),moved=Math.hypot(b.x-a.x,b.z-a.z);assert(moved<=.30*Math.max(1,b.frame-a.frame)+.1,"Unexpected position jump");distance+=moved;frames+=b.frame-a.frame;
    if(n===499)throw Error("Physical approach to teacher timed out");
   }
  }
  await p.waitForFunction(name=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name===name),site.teacher,{timeout:15000});
  read=await get();teacher=read.active.find(a=>a.kind==="teacher"&&a.name===site.teacher);assert(teacher);
  console.log("TEACHER_STREAMED_AFTER_PHYSICAL_APPROACH",JSON.stringify({teacher:site.teacher,distance,frames,waypoints:waypoints.length}));
 }
 for(let n=0;n<80;n++){
  const a=await get();if(a.near==="school-citizen-"+teacher.id){assert(distance>.12||n===0);return {distance,frames};}
  const actual=a.active.find(t=>t.id===teacher.id);assert(actual,"Teacher departed from the scheduled room");
  const dx=actual.x-a.x,dz=actual.z-a.z,forward=dx*a.fx+dz*a.fz,right=dx*a.fz-dz*a.fx;
  const key=Math.abs(forward)>Math.abs(right)?(forward>0?"ArrowUp":"ArrowDown"):(right>0?"ArrowRight":"ArrowLeft");
  await p.keyboard.down(key);
  try{await p.waitForFunction(frame=>window.__auroraDebug.frameCount>=frame+3,a.frame,{timeout:15000});}finally{await p.keyboard.up(key);}
  const b=await get();const moved=Math.hypot(b.x-a.x,b.z-a.z);distance+=moved;frames+=b.frame-a.frame;
  assert(moved<=.30*Math.max(1,b.frame-a.frame)+.1,"Unexpected position jump");
 }
 throw Error("Couldn't physically approach "+site.teacher);
}
export async function openPresentLesson(p,id){
 const lesson=LESSONS.find(l=>l.id===id);assert(lesson);
 await p.waitForFunction(()=>window.__auroraDebug&&window.__auroraAssetStatus?.().metadataLoaded,null,{timeout:90000});
 await closeMenus(p);await waitMovementReady(p);
 const before=await snapshot(p),wallet=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")));
 const cp=teachingCheckpoint(before,wallet,lesson);
 // Separate disposable setup checkpoint between departments; no lesson data
 // is changed by this fixture and no movement result is attributed to it.
 if(await p.evaluate(({room,x,z})=>window.__auroraDebug.room!==room||Math.hypot(window.__auroraDebug.player.position.x-x,window.__auroraDebug.player.position.z-z)>4,cp.position)||schoolClock(before).subject!==cp.site.subject){
  if(!initialized.has(p)){
    await p.addInitScript(()=>{const data=sessionStorage.getItem("aurora-teacher-test-checkpoint");if(!data)return;sessionStorage.removeItem("aurora-teacher-test-checkpoint");const {story,position}=JSON.parse(data);localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));});
    initialized.add(p);
  }
  // Install *on next document*, not before pagehide autosave; otherwise the
  // old page overwrites the isolated fixture with its current location.
  await p.evaluate(data=>sessionStorage.setItem("aurora-teacher-test-checkpoint",JSON.stringify(data)),cp);
  await p.reload({waitUntil:"domcontentloaded"});await waitRoom(p,cp.site.sector);
 }
 await waitMovementReady(p);
 await p.waitForFunction(name=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name===name),cp.site.teacher,{timeout:30000});
 const step=await walkToTeacher(p,cp.site);
 assert.deepEqual((await snapshot(p)).lessonProgress,before.lessonProgress);
 await tap(p);const start=p.locator("#scheduledLessonStart");
 assert.equal(await start.getAttribute("data-lesson-id"),id,id+" not next legitimate lesson");
 await start.tap();await p.locator("[data-lesson-attendance=present]").waitFor({timeout:15000});
 const after=await snapshot(p);assert.deepEqual(after.lessonProgress,before.lessonProgress);assert.equal(after.actionDay,cp.story.actionDay);assert.equal(after.actionBlockIndex,cp.story.actionBlockIndex);
 console.log("PHYSICAL_TEACHER_CHECKPOINT",JSON.stringify({id,teacher:cp.site.teacher,room:cp.site.room,...step,fixture:true}));
}
