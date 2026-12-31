import {reachPage,revealGrimoireText} from "./test-paged-ui-helpers.mjs";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("request",req=>{if(new URL(req.url()).origin!==new URL(url).origin)external.push(req.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug?.schoolEvents,undefined,{timeout:90000,polling:100});}
async function fixture(page){
  await page.addInitScript(()=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    const lanterns=["lantern1","lantern2","lantern3"];
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:lanterns,registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:{version:1,records:{y1_magia_01:{stage:8,step:0,mistakes:1},y1_historia_01:{stage:8,step:0,mistakes:0},y1_pocoes_01:{stage:2,step:0,mistakes:0}}},narrativeProgress:{version:1,guardian:{accepted:true,reported:true}}}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1},{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1},{id:"field_notebook",name:"Caderno de campo",quantity:1}]}));
    localStorage.setItem("aurora.schoolEvents.v1",JSON.stringify({version:1,activeEventId:null,earnedTitles:["Guardião da Primeira Luz","Primeiro Dia na Aurora"],completedAt:{year1_first_light:1,year1_arrival_ceremony:1},events:{year1_first_light:{status:"completed",completedObjectives:["learn_lumen","light_lantern1","light_lantern2","light_lantern3"]},year1_arrival_ceremony:{status:"completed",completedObjectives:["arrive_at_portal","meet_elowen","read_noticeboard","choose_house"]}}}));
  });
}
async function openTab(page,id){await page.locator('[data-grim-tab="'+id+'"]').click();assert.equal(await page.locator('[data-grim-tab="'+id+'"]').getAttribute("aria-selected"),"true");}
async function overview(page){
  const groups=page.locator("#grimPanel .grim-shelf");
  assert(await groups.count()>=6);
  assert.equal(await page.locator("#grimPanel .grim-shelf[open]").count(),0);
  const seen=new Set();let text="";
  const pager=page.getByRole("navigation",{name:"Páginas da jornada"});
  for(let i=0;i<15;i++){
    for(const group of await groups.all())if(await group.isVisible()){const label=await group.locator(":scope > summary").innerText();await group.locator(":scope > summary").click();seen.add(label);text+=" "+await group.innerText();await group.locator(":scope > summary").click();}
    text+=" "+await page.locator("#bookPages").innerText();const next=pager.getByRole("button",{name:"Próxima página"});if(await next.isDisabled())break;await next.click();
  }
  assert.equal(seen.size,await groups.count());for(const expected of ["Casa Aurora","Selo de matrícula","3 de 3","Guardião da Primeira Luz","Folha dos primeiros arquitetos","Anotação da guardiã","2 / 2 páginas","A segurança no uso da magia","Como estudar fontes mágicas","leitura provisória contextualizada"])assert(text.includes(expected),"missing actual record "+expected);assert.equal(await page.locator('[role="tab"]').count(),8);
  for(let i=0;i<15;i++){const prev=pager.getByRole("button",{name:"Página anterior"});if(await prev.isDisabled())break;await prev.click();}
  await page.locator("#grimPanel").evaluate(panel=>panel.scrollTop=0);
}
async function geometry(page,w,h){
  const data=await page.evaluate(()=>{const box=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height,scrollW:e.scrollWidth,clientW:e.clientWidth}};return {book:box("#book"),header:box(".grim-header"),tabs:box(".grim-tabs"),panel:box(".grim-panel"),close:box("#bookClose"),buttons:[...document.querySelectorAll(".grim-tab")].map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,l:r.left,r:r.right,t:r.top,b:r.bottom};})};});
  for(const key of ["book","header","tabs","panel","close"]){const b=data[key];assert(b.l>=-1&&b.r<=w+1&&b.t>=-1&&b.b<=h+1,key+" outside viewport "+JSON.stringify(data));}
  assert(data.panel.scrollW<=data.panel.clientW+2,"horizontal panel overflow "+JSON.stringify(data));
  assert(data.panel.h>110,"reading pane too small "+JSON.stringify(data));
  for(const r of data.buttons){assert(r.h>=43&&r.w>=44,"tiny touch tab "+JSON.stringify(data));assert(r.l>=data.tabs.l-1&&r.r<=data.tabs.r+1&&r.t>=data.tabs.t-1&&r.b<=data.tabs.b+1,"tab clipped "+JSON.stringify(data));}
  console.log("GRIMOIRE_LAYOUT_PASS",w,h,JSON.stringify({book:data.book,panel:data.panel,tabs:data.tabs}));
}
async function screenshot(page,name){if(process.env.AURORA_CAPTURE_DIR)await page.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/"+name+".png"});}
try{
  const desktop=await browser.newPage({viewport:{width:1280,height:720}});observe(desktop);await fixture(desktop);await ready(desktop);
  await desktop.keyboard.press("g");await desktop.locator("#book").waitFor({state:"visible"});await overview(desktop);await geometry(desktop,1280,720);
  await screenshot(desktop,"grimoire-desktop-overview");
  await desktop.locator('[data-grim-tab="overview"]').focus();await desktop.keyboard.press("ArrowRight");assert.equal(await desktop.locator('[data-grim-tab="spells"]').getAttribute("aria-selected"),"true");
  assert((await desktop.locator("#grimPanel").innerText()).includes("Lumen"));
  await desktop.locator(".grim-filter").selectOption("locked");await desktop.locator(".grim-search-input").fill("Clarus");
  const visible=desktop.locator(".grim-card:not([hidden])");assert.equal(await visible.count(),1);assert((await visible.innerText()).includes("Clarus")&&(await visible.innerText()).includes("Ainda não estudado"));
  await openTab(desktop,"potions");assert((await revealGrimoireText(desktop,"Nenhuma receita estudada")).includes("Nenhuma receita estudada"));assert.equal(await desktop.locator(".grim-unknown-grid .grim-card").count(),7);
  assert(!(await desktop.locator("#grimPanel").textContent()).includes("Lavanda Lunar"));assert(!(await desktop.locator("#grimPanel").textContent()).includes("Brilho Suave"));assert.equal(await desktop.locator("[data-potion-practice]").count(),10);assert.equal(await desktop.locator("[data-potion-practice][data-status=registered]").count(),0);
  await openTab(desktop,"bestiary");assert.equal(await desktop.locator(".grim-unknown-grid .grim-card").count(),5);
  assert(!(await desktop.locator("#grimPanel").textContent()).includes("Lumifelis"));
  await openTab(desktop,"relics");await desktop.locator(".grim-details summary").first().click();assert((await desktop.locator(".grim-details[open]").innerText()).includes("três mãos distintas"));
  await screenshot(desktop,"grimoire-desktop-discoveries");
  await openTab(desktop,"history");assert((await revealGrimoireText(desktop,"leitura provisória contextualizada")).includes("leitura provisória contextualizada"));
  await openTab(desktop,"lessons");assert((await desktop.locator("#grimPanel").textContent()).includes("/ 280"));await desktop.getByRole("button",{name:"Currículo e provas"}).click();await desktop.locator("[data-curriculum-coverage] summary").click();assert.equal(await desktop.locator("[data-curriculum-subject]").count(),10);assert((await desktop.locator("[data-curriculum-subject=magia]").innerText()).includes("28/28 implementadas"));assert((await desktop.locator("[data-curriculum-coverage]").innerText()).includes("não é uma prova semestral"));assert.deepEqual(await desktop.locator("[data-grim-lesson]").evaluateAll(cards=>cards.map(c=>c.dataset.grimLesson)),LESSONS.map(l=>l.id));
  await desktop.locator(".grim-catalog-back").click();const subjects=desktop.getByRole("navigation",{name:"Páginas de disciplinas"});for(let i=0;i<5&&!await desktop.locator("[data-grim-discipline=pocoes]").isVisible();i++)await subjects.getByRole("button",{name:"Próxima página"}).click();await desktop.locator("[data-grim-discipline=pocoes]").click();assert(await desktop.locator("#grimLessonIndex").getAttribute("open")!==null);
  const unfinished=desktop.locator(".grim-card").filter({hasText:"Regras do laboratório e segurança"});await reachPage(desktop,unfinished,desktop.getByRole("navigation",{name:"Páginas do grimório",exact:true}));await unfinished.getByRole("button",{name:"Consultar / traçar rota"}).click();
  await desktop.locator("#lessonDialog").waitFor({state:"visible"});assert(!(await desktop.locator("#book").isVisible()));assert((await desktop.locator("#lessonBody").innerText()).includes("Regras do laboratório e segurança"));
  await desktop.locator("#lessonDialog .lesson-close").first().click();
  await desktop.close();
  const mobileContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const mobile=await mobileContext.newPage();observe(mobile);await fixture(mobile);await ready(mobile);
  await mobile.locator("#compass").tap();await mobile.locator("#book").waitFor({state:"visible"});await overview(mobile);await geometry(mobile,390,844);await screenshot(mobile,"grimoire-portrait-overview");
  await openTab(mobile,"relics");await mobile.locator(".grim-details summary").first().tap();await screenshot(mobile,"grimoire-portrait-discoveries");
  await mobile.setViewportSize({width:320,height:568});await geometry(mobile,320,568);
  await mobile.setViewportSize({width:844,height:390});await geometry(mobile,844,390);await screenshot(mobile,"grimoire-landscape-discoveries");assert.equal(await mobile.locator('[data-grim-tab="relics"]').getAttribute("aria-selected"),"true");
  await mobile.locator("#bookClose").tap();assert(!(await mobile.locator("#book").isVisible()));
  await mobileContext.close();
  const fresh=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});observe(fresh);await ready(fresh);await fresh.keyboard.press("g");await fresh.locator("#book").waitFor({state:"visible"});
  assert(!(await fresh.locator("#bookPages").innerText()).includes("Guardião da Primeira Luz"));await openTab(fresh,"achievements");assert(!await fresh.locator(".grim-card[data-status=registered]").count());await openTab(fresh,"spells");assert(!await fresh.locator(".grim-card[data-status=registered]").count());
  await fresh.close();
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("GRIMOIRE_REAL_PROGRESS_TABS_SEARCH_FILTER_DISCLOSURE_LESSON_LINK_AND_NO_FALSE_UNLOCKS_PASS");
}finally{await browser.close()}
