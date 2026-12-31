import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {validatePortableJourney} from "./src/journey.js";
const url=(process.env.AURORA_TEST_URL||"http://127.0.0.1:4173").replace(/\/$/,"");
const out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-hud-night";await mkdir(out,{recursive:true});
const evidence={samples:[],errors:[],external:[]};
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await context.newPage();page.on("pageerror",e=>evidence.errors.push(e.message));page.on("console",m=>{if(m.type()==="error")evidence.errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))evidence.external.push(r.url())});
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const pos=()=>page.evaluate(()=>{const p=window.__auroraDebug.player.position;return [p.x,p.y,p.z]});
const tap=async sel=>{await page.locator(sel).first().tap({timeout:20000})};
const visible=async sel=>page.locator(sel).first().waitFor({state:"visible",timeout:20000});
const hidden=async sel=>page.locator(sel).first().waitFor({state:"hidden",timeout:20000});
const shot=async(name,w)=>{await page.screenshot({path:out+"/"+w+"-"+name+".png",timeout:20000})};
function overlap(a,b){return a&&b&&Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));}
async function box(sel,w,h,min=0){const r=await page.locator(sel).first().boundingBox();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,JSON.stringify({sel,r,w,h}));if(min)assert.ok(r.width>=min-.1&&r.height>=min-.1,JSON.stringify({sel,r}));return r}
async function modal(sel,close,w,h){await visible(sel);const r=await box(sel,w,h),b=await box(close,w,h,44);const size=await page.locator(sel).evaluate(e=>({w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight}));assert.ok(size.sw<=size.w+2,JSON.stringify({sel,size}));return {r,b,size}}
try{
 await page.addInitScript(()=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:.2}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]}));
 });
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug?.frameCount>5&&!window.__auroraDebug.paused,null,{timeout:90000});
 await page.setViewportSize({width:844,height:390});
 await page.waitForFunction(()=>innerWidth===844&&innerHeight===390);
 const before=await pos(),progress=await save();
 await tap("#missions");await visible("#narrativeDialog");
 await tap("#chronicleRoute");await hidden("#narrativeDialog");
 const missionGuide=await page.locator("#objectiveDirection").innerText();
 assert.ok(missionGuide);
 assert.deepEqual(await pos(),before);await shot("rota-missao-real",844);
 await tap("#todayToggle");await visible("#todayPanel");await tap("[data-today-scope=lessons]");
 const locked=page.getByRole("button",{name:/Acompanhar aula de História da Magia/});for(let p=0;p<3&&!await locked.isVisible();p++)await page.getByRole("navigation",{name:"Aulas de hoje"}).getByRole("button",{name:"Próxima página"}).tap();assert.equal(await locked.innerText(),"Ver rota");
 await locked.tap();await hidden("#todayPanel");const fallback=await page.locator("#objectiveDirection").innerText();
 assert.ok(fallback.includes("Sem conexão autorizada"),fallback);assert.deepEqual(await pos(),before);await shot("rota-aula-selada",844);
 await tap("#todayToggle");await visible("#todayPanel");await tap("[data-today-scope=lessons]");
 const herb=page.getByRole("button",{name:/Acompanhar aula de Herbologia/});for(let p=0;p<3&&!await herb.isVisible();p++)await page.getByRole("navigation",{name:"Aulas de hoje"}).getByRole("button",{name:"Próxima página"}).tap();assert.equal(await herb.innerText(),"Ir para a sala");await herb.tap();await hidden("#todayPanel");
 const guide=await page.locator("#objectiveDirection").innerText();assert.match(guide,/Siga para|Siga a trilha|Objetivo marcado|Objetivo próximo|Acesso próximo/);assert.deepEqual(await pos(),before);
 await shot("rota-aula-herbologia",844);
 await page.keyboard.down("w");await page.waitForTimeout(800);await page.keyboard.up("w");
 const after=await pos();assert.ok(Math.hypot(after[0]-before[0],after[2]-before[2])>.03,JSON.stringify({before,after}));assert.ok(Math.hypot(after[0]-before[0],after[2]-before[2])<12,"unexpected position jump");
 const saved=await save();assert.deepEqual(saved.lessonProgress,progress.lessonProgress);assert.deepEqual(saved.narrativeProgress,progress.narrativeProgress);await shot("rota-aula-andando",844);
 await tap("#miniMapPanel");await visible("#castleMap");if(await page.locator("#atlasQuickNavigation").getAttribute("open")===null)await tap("[data-atlas-page=atlasQuickNavigation]");await page.locator("#atlasQuickNavigation").evaluate(el=>el.scrollIntoView({block:"start"}));await shot("atlas-cartoes-em-foco",844);await tap("#closeCastleMap");
 evidence.samples.push({before,after,missionGuide,fallback,guide,lessonUnchanged:true});
  assert.deepEqual(evidence.errors,[]);assert.deepEqual(evidence.external,[]);console.log("HUD_NIGHT_ACTUAL_MISSION_CLASS_ROUTES_LOCKED_FALLBACK_AND_MOVEMENT_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify(evidence,null,2));await browser.close();}
