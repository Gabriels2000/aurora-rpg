import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {RESEARCH_RUNES,emptyResearch} from "./src/research-engine.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const executablePath=process.env.AURORA_CHROMIUM_PATH,useWebkit=process.env.AURORA_PET_ENGINE==="webkit";
const browser=useWebkit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,housingWing:"masculina",temporusBonded:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const errors=[];
const ready=(p,room)=>p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&d.getTemporusStatus().follower?.visible;},room,{timeout:90000,polling:100});
const start=async(position,story,economy)=>{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(({position,story,economy})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,...position}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(economy));},{position,story,economy});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,position.room);return {c,p};
};
const ask=async(p,id)=>{await p.locator("#compass").tap();await p.locator("#"+id).tap();return p.locator("#dialogText").innerText();};
const close=p=>p.locator("#dialogClose").tap();
const saved=p=>p.evaluate(()=>({story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),wallet:JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")),pet:window.__auroraDebug.getTemporusStatus()}));
try{
 const early=await start({room:"hall",x:-26,z:-36.2},{...base,narrativeProgress:{version:1,guardian:{accepted:true,reported:false}}},wallet);
 const {p}=early;
 assert((await ask(p,"temporusTrailButton")).includes("depois de sua abertura legítima"));assert.equal((await saved(p)).pet.trail,null);await close(p);
 assert((await ask(p,"temporusPatrolButton")).includes("Ainda não é"));await close(p);
 const msg=await ask(p,"temporusClueButton");assert(msg.includes("Selo oculto da guardiã"),msg);
 const found=await saved(p);assert.equal(found.pet.sniff.visible,true);assert.deepEqual(found.wallet.inventory,[]);assert.equal(found.story.narrativeProgress.guardian.reported,false);await close(p);await early.c.close();
 console.log("TEMPORUS_REAL_AUTHORIZED_CLUE_NO_PICKUP_NO_PRESEAL_TRAIL_PASS");
 let access=emptyAcademicAccess(),lessons=emptyLessonProgress();
 for(const e of ACADEMIC_ACCESS_EVENTS){const a=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});assert(a.changed);access=a.progress;}
 for(const l of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_herbologia_01","y1_caligrafia_runica_01"].includes(l.id)))for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const a=applyLessonAction(lessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(a.ok);lessons=a.progress;}
 const night={...base,academicAccess:access,lessonProgress:lessons,actionBlockIndex:12,narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true,night:"observed",seal:true}}};
 const after=await start({room:"academic-basement",x:0,z:5.9},night,{...wallet,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]});
 const q=after.p;const trail=await ask(q,"temporusTrailButton");assert(trail.includes("marcou o trecho seguro"),trail);
 const a=await saved(q);assert.equal(a.pet.trail.room,"academic-basement");assert(a.pet.trail.visible&&a.pet.trail.count>0&&a.pet.trail.count<=7);assert.deepEqual(a.story.academicAccess,access);assert.equal(a.story.actionBlockIndex,12);
 await close(q);
 await q.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-2.25,0,5.6);d.collider.position.set(-2.25,.86,5.6);d.camera.target.set(-2.25,1.05,5.6);});
 await q.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-return");await q.locator("#touchInteract").tap();await ready(q,"hall");
 assert.equal((await saved(q)).pet.trail.visible,false);
 let observed=null;
 const patrols=await q.evaluate(()=>window.__auroraDebug.getPopulationStatus().active.filter(a=>a.kind==="teacher"&&a.routine==="patrol"));
 for(const t of patrols){
  const move=await q.evaluate(id=>{const d=window.__auroraDebug,a=d.getPopulationStatus().active.find(x=>x.id===id);if(!a)return false;const pos=[[a.x+.6,a.z],[a.x-.6,a.z],[a.x,a.z+.6],[a.x,a.z-.6]].find(([x,z])=>!d.getHallProbe(x,z).blocked);if(!pos)return false;d.player.position.set(pos[0],0,pos[1]);d.collider.position.set(pos[0],.86,pos[1]);d.camera.target.set(pos[0],1.05,pos[1]);return true;},t.id);
  if(!move)continue;await q.waitForTimeout(250);
  const notice=await ask(q,"temporusPatrolButton");if(notice.includes("percebeu a ronda de")){assert(patrols.some(a=>notice.includes(a.name)));observed=notice;await close(q);break;}await close(q);
 }
 assert(observed,"No real nearby patrol was found");
 const b=await saved(q);assert.equal(b.story.actionBlockIndex,12);assert.equal(b.story.narrativeProgress.research.seal,true);assert.deepEqual(b.story.academicAccess,access);assert.deepEqual(errors,[]);
 console.log("TEMPORUS_REAL_SAFE_TRAIL_DISPOSAL_NIGHT_PATROL_NO_ACCESS_CHANGE_PASS",observed);await after.c.close();
}finally{await browser.close();}
