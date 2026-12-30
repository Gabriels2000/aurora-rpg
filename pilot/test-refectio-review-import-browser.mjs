import assert from "node:assert/strict";
import {chromium} from "playwright";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4216",out=process.env.AURORA_REFECTIO_EVIDENCE||"/tmp/aurora-refectio-evidence",saveFile=out+"/refectio-before-review-export.json";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const b=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
const c=await b.newContext({viewport:{width:1920,height:1080},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await c.newPage(),errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text())});p.on("dialog",d=>d.accept());p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const snapshot=()=>p.evaluate(()=>{const d=window.__auroraDebug;return {actor:d.getNearbyActor(),paused:d.paused,dialogOpen:d.dialogOpen,camera:d.getCameraModeStatus(),cast:d.getCastPresentation(),review:d.getMagicReviewStatus(),todayHidden:document.querySelector("#todayPanel").hidden,technicalOpen:document.querySelector("#technicalHud")?.open,dialogs:[...document.querySelectorAll("dialog[open]")].map(x=>x.id),feedback:document.querySelector("#quickSpellFeedback")?.textContent,body:document.body.className};});
try{
 const imported=JSON.parse(await readFile(saveFile,"utf8"));assert(imported.records[1].narrativeProgress.spellPractice.completed.includes("refectio_minor"));
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>window.__auroraAssetStatus?.().protagonistLoaded,null,{timeout:90000});await waitMovementReady(p);
 await p.locator("#journeyButton").tap();await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#saveFile").setInputFiles(saveFile)]);
 await p.waitForFunction(()=>window.__auroraDebug?.room==="academic-floor-4"&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug.getSectorStatus().loaded,null,{timeout:90000});await waitMovementReady(p);
 const status=await p.evaluate(()=>window.__auroraDebug.getQuickSpells());assert.equal(status.learned.length,10);assert(status.learned.includes("refectio_minor"));console.log("AFTER_REAL_IMPORT",JSON.stringify(await snapshot()));
 await p.waitForFunction(()=>{const d=window.__auroraDebug;return !d.getCameraModeStatus().transition&&!d.getCastPresentation()?.active},null,{timeout:15000});console.log("BEFORE_BOOK_SETTLED",JSON.stringify(await snapshot()));
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="spells"]').tap();const button=p.locator('[data-magic-review="refectio_minor"]');await button.waitFor({state:"visible"});console.log("BOOK_PRE_CLICK",JSON.stringify(await snapshot()));
 const stableSave=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));delete s.updatedAt;return s;});const before=await stableSave();await button.tap();
 const samples=[];let observed=false;
 for(let i=0;i<70;i++){const s=await snapshot();samples.push(s);if(s.review.active&&s.review.review?.stage?.response?.refectioGap<.15){observed=true;break;}await p.waitForTimeout(250);}
 await writeFile(out+"/review-import-samples.json",JSON.stringify(samples,null,2));assert(observed,JSON.stringify(samples[0]));await premiumCapture(p,"refectio_minor-review-1920");if(await p.locator("#lote8MagicReviewSkip").isVisible())await p.locator("#lote8MagicReviewSkip").tap();await waitMovementReady(p);assert.deepEqual(await stableSave(),before);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("REFECTIO_REAL_PORTABLE_SAVE_IMPORT_TEN_LEARNED_READ_ONLY_3D_REVIEW_NO_PROGRESS_MUTATION_PASS");
}finally{await b.close()}
