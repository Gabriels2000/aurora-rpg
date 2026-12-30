// Test-only input helper: drives the same finite-state control engine or
// actual browser controls. It is not bundled by the game.
import assert from "node:assert/strict";
import {createPracticeChallenge,practiceChallengeProfile} from "./src/practice-challenge.js";
export function earnedPracticeReceipt(spell){
 const c=createPracticeChallenge(spell),p=c.config;
 assert(c.aimAt((p.aim.min+p.aim.max)/2));assert(c.confirmAim().ok);
 if(p.mode==="translation"){for(let n=10;n<=70;n+=10)assert(c.moveAlong(n).ok);assert(c.moveAlong(78).ok);const done=c.confirmMotion();assert(done.ok);return done.receipt;}
 let done;for(let i=0;i<p.pulses;i++){assert(c.beginCharge());while(c.snapshot().charge<(p.charge.min+p.charge.max)/2)c.advance(20);done=c.releaseCharge();assert(done.ok);}return done.receipt;
}
export async function aimPracticeByInput(page,spell,{touch=true}={}){
 const aim=page.locator("#practiceAim"),p=practiceChallengeProfile(spell);
 await aim.waitFor({state:"visible"});const b=await aim.boundingBox(),fraction=(p.aim.min+p.aim.max)/200;
 if(touch)await aim.tap({position:{x:b.width*fraction,y:b.height/2}});
 else await aim.click({position:{x:b.width*fraction,y:b.height/2}});
 let current=Number(await aim.inputValue()),target=Math.round((p.aim.min+p.aim.max)/2);
 if(current<p.aim.min||current>p.aim.max){
  await aim.focus();for(let i=0;i<100&&current!==target;i++){
   await page.keyboard.press(current<target?"ArrowRight":"ArrowLeft");const newValue=Number(await aim.inputValue());if(newValue===current)break;current=newValue;
  }
 }
 assert(current>=p.aim.min&&current<=p.aim.max,"Real range input did not align");
 if(touch)await page.locator("#practiceAlign").tap();else await page.locator("#practiceAlign").click();
 await page.locator(p.mode==="translation"?"#practiceMotion":"#practiceHold").waitFor({state:"visible"});
}
export async function chargePracticeByInput(page,spell,{touch=true,short=false}={}){
 const hold=page.locator("#practiceHold"),p=practiceChallengeProfile(spell),meter=page.locator("#practiceMeter");
 await hold.waitFor({state:"visible"});
 let cdp=null;
 if(touch){try{cdp=await page.context().newCDPSession(page);}catch{}}
 const target=(p.charge.min+p.charge.max)/2;
 if(cdp){
  const b=await hold.boundingBox();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
 }else{await hold.focus();await page.keyboard.down("Enter");}
 try{
  if(short){await page.waitForTimeout(40);}
  else await page.waitForFunction(t=>Number(document.querySelector("#practiceMeter")?.dataset.energy)>=t,target,{timeout:30000});
 }finally{
  if(cdp){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
  else await page.keyboard.up("Enter");
 }

}
export async function movePracticeByInput(page,{touch=true,short=false}={}){
 const motion=page.locator("#practiceMotion");await motion.waitFor({state:"visible"});
 if(short){await page.locator("#practiceMotionCommit").tap();return;}
 let cdp=null;if(touch){try{cdp=await page.context().newCDPSession(page);}catch{}}
 if(cdp){
  const b=await motion.boundingBox(),start=b.x+12,y=b.y+b.height/2,target=b.x+12+(b.width-24)*.78;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:start,y}]});
  for(let i=1;i<=14;i++){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:start+(target-start)*i/14,y}]});await page.waitForTimeout(25);}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();
 }else{await motion.focus();for(let i=0;i<78;i++)await page.keyboard.press("ArrowRight");}
 const v=Number(await motion.inputValue());assert(v>=72&&v<=84,"Physical drag ended outside the mark: "+v);
 await page.locator("#practiceMotionCommit").tap();
}
export async function playPracticeChallenge(page,spell,{touch=true}={}){
 await page.locator("#practiceChallenge[open]").waitFor({state:"visible"});await aimPracticeByInput(page,spell,{touch});
 const p=practiceChallengeProfile(spell);
 if(p.mode==="translation")await movePracticeByInput(page,{touch});
 else for(let pulse=0;pulse<p.pulses;pulse++)await chargePracticeByInput(page,spell,{touch});
 await page.locator("#practiceChallenge").waitFor({state:"hidden",timeout:20000});
}
