import { chromium } from "playwright";
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],externalRequests=[];
page.on("request",r=>{if(new URL(r.url()).origin!=="http://127.0.0.1:4173")externalRequests.push(r.url())});
page.on("pageerror",e=>errors.push("pageerror "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text())});page.on("requestfailed",r=>errors.push("request "+r.url()));page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});
async function frames(n){await page.waitForFunction(v=>window.__auroraDebug&&window.__auroraDebug.frameCount>=v,n,{timeout:90000,polling:100})}
try{
 await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});
 await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal&&["academy","cart","noticeboard","lantern3","east-wall","west-wall"].every(id=>a.colliderIds.includes(id))},undefined,{timeout:90000,polling:100});await frames(3);
 await page.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:15000,polling:100});
 const startup=await page.evaluate(()=>({fps:document.querySelector("#fps")?.textContent,build:document.querySelector("#buildCommit")?.textContent,statusClass:document.querySelector("#status")?.className,audio:document.querySelectorAll("audio,button[aria-label*=som i],button[aria-label*=audio i]").length}));
 if(!startup.fps||startup.fps.includes("—"))throw Error("FPS did not leave placeholder after first rendered frame");
 if(!startup.build||startup.build.includes("__AURORA_BUILD_SHA__"))throw Error("Build SHA stamp was not replaced");
 if(startup.statusClass.includes("is-error")||await page.evaluate(()=>window.__auroraHasFatalError?.()))throw Error("Unexpected fatal status on successful startup");
 if(externalRequests.length)throw Error("External requests detected (CDN forbidden): "+externalRequests.join(", "));
 const decoder=await page.request.get("http://127.0.0.1:4173/vendor/meshopt_decoder.js");if(!decoder.ok())throw Error("Local meshopt decoder missing");
 const anim=await page.evaluate(()=>Object.fromEntries(Object.entries(window.__auroraAnimations||{}).map(([k,v])=>[k,Boolean(v)])));if(!anim.Idle||!anim.Walk||!anim.CastLume)throw Error("Idle/Walk/CastLume animation group missing: "+JSON.stringify(anim));
 if(startup.audio)throw Error("Audio UI detected; project must remain silent");
 for(const [value,label] of [["low","Baixa"],["balanced","Equilibrada"],["high","Alta"]]){
  await page.locator("#quality").selectOption(value);
  await page.waitForFunction(expected=>document.querySelector("#qualityStatus")?.textContent===expected,label,{timeout:5000});
 }
 await page.locator("#quality").selectOption("auto");
 const env=await page.evaluate(()=>({renderer:document.querySelector("#renderCanvas")?.getContext("webgl2")?.getParameter(0x1F01)||"unknown",frame:window.__auroraDebug.frameCount}));console.log("ENV",JSON.stringify(env));
 const report=[];
 for(const key of ["w","a","s","d","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"]){
  const b=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,a:window.__auroraDebug.camera.alpha,b:window.__auroraDebug.camera.beta,f:window.__auroraDebug.frameCount}));
  await page.keyboard.down(key);let f;
  try{await page.waitForFunction(({start,k})=>{let d=window.__auroraDebug;return d&&d.frameCount>=start+4&&d.keys.has(k)&&d.lastMovement?.keys?.includes(k)},{start:b.f,k:key.toLowerCase()},{timeout:90000,polling:100});f=await page.evaluate(()=>window.__auroraDebug.frameCount)}finally{await page.keyboard.up(key)}
  await frames(f+2);const a=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,a:window.__auroraDebug.camera.alpha,b:window.__auroraDebug.camera.beta,f:window.__auroraDebug.frameCount}));
  const pass=Math.hypot(a.x-b.x,a.z-b.z)>.08&&Math.abs(a.a-b.a)<1e-8&&Math.abs(a.b-b.b)<1e-8;const row={key,result:pass?"PASS":"FAIL",dx:+(a.x-b.x).toFixed(3),dz:+(a.z-b.z).toFixed(3)};report.push(row);console.log("DIRECTION",JSON.stringify(row));if(!pass)throw Error("Direction failed "+key)
 }
 const pos=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 await page.evaluate(()=>{window.__auroraDebug.saveProgress();window.__auroraDebug.saveStory()});
 await page.waitForFunction(({x,z})=>{let s=JSON.parse(localStorage.getItem("aurora-pilot-v1")||"null");return s&&Math.abs(s.x-x)<.02&&Math.abs(s.z-z)<.02},pos,{timeout:15000,polling:100});
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-pilot-v1")||"null"));await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});await frames(2);
 const restored=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 if(Math.abs(restored.x-saved.x)>.05||Math.abs(restored.z-saved.z)>.05)throw Error("Autosave restore failed");
 if(errors.length)throw Error(errors.join(" | "));
 await page.screenshot({path:"../artifacts/aurora-browser-smoke.png"});
 const mobilePage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 mobilePage.on("pageerror",e=>errors.push("mobile pageerror "+e.message));
 mobilePage.on("console",m=>{if(m.type()==="error")errors.push("mobile console "+m.text())});
 await mobilePage.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 await mobilePage.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});
 await mobilePage.waitForFunction(()=>window.__auroraDebug.frameCount>=3,undefined,{timeout:90000,polling:100});
 await mobilePage.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal},undefined,{timeout:90000,polling:100});
 const mobileStatus=await mobilePage.evaluate(()=>{const el=document.querySelector("#status");el.classList.add("is-error");const s=getComputedStyle(el);const result={display:s.display,position:s.position,zIndex:s.zIndex,bottom:s.bottom,build:document.querySelector("#buildCommit")?.textContent};el.classList.remove("is-error");return result});
 if(mobileStatus.display!=="block"||mobileStatus.position!=="fixed"||mobileStatus.zIndex!=="60")throw Error("Fatal status is not visible on mobile");
 if(!mobileStatus.build||mobileStatus.build.includes("__AURORA_BUILD_SHA__"))throw Error("Mobile build SHA stamp was not replaced");
 await mobilePage.screenshot({path:"../artifacts/aurora-browser-smoke-mobile.png"});
 await mobilePage.close();
 console.log("SMOKE_PASS",JSON.stringify({directions:report,autosave:"PASS",quality:"PASS",fps:"PASS",desktop:"PASS",mobile:"PASS",errors:errors.length}));
}finally{await browser.close()}
