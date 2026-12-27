import { chromium } from "playwright";
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
page.on("pageerror",e=>errors.push("pageerror "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text())});page.on("requestfailed",r=>errors.push("request "+r.url()));page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});
async function frames(n){await page.waitForFunction(v=>window.__auroraDebug&&window.__auroraDebug.frameCount>=v,n,{timeout:90000,polling:100})}
try{
 await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});await frames(3);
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
 await page.screenshot({path:"../artifacts/aurora-browser-smoke.png"});console.log("SMOKE_PASS",JSON.stringify({directions:report,autosave:"PASS",errors:0}));
}finally{await browser.close()}
