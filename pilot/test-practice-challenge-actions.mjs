// Test-only input helper: drives the same finite-state control engine or
// actual browser controls. It is not bundled by the game.
import assert from "node:assert/strict";
import {createPracticeChallenge,practiceChallengeProfile} from "./src/practice-challenge.js";
export function earnedPracticeReceipt(spell){
 const c=createPracticeChallenge(spell),p=c.config;
 assert(c.aimAt((p.aim.min+p.aim.max)/2));assert(c.confirmAim().ok);
 if(p.mode==="reconstruction"){for(const piece of p.pieces){const slot=p.slots.find(s=>s.shape===piece.shape);const done=c.fitPiece(piece.id,slot.id);assert(done.ok);if(done.receipt)return done.receipt;}throw Error("Refectio proof missing");}
 if(p.mode==="shield"){c.advance(100);assert(c.beginCharge());while(c.snapshot().charge<81)c.advance(20);const done=c.releaseCharge();assert(done.ok);return done.receipt;}
 if(p.mode==="shape"){for(let n=10;n<=50;n+=10)assert(c.moveAlong(n).ok);assert(c.confirmMotion().ok);for(let n=10;n<=50;n+=10)assert(c.moveAlong(n).ok);const done=c.confirmMotion();assert(done.ok);return done.receipt;}
 if(p.mode==="levitation"){for(let n=10;n<=60;n+=10)assert(c.moveAlong(n).ok);assert(c.confirmMotion().ok);for(let n=50;n>=0;n-=10)assert(c.moveAlong(n).ok);const done=c.confirmMotion();assert(done.ok);return done.receipt;}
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
 await page.locator(p.mode==="reconstruction"?"#practiceNodeGrid":["translation","levitation","shape"].includes(p.mode)?"#practiceMotion":"#practiceHold").waitFor({state:"visible"});
}
export async function chargePracticeByInput(page,spell,{touch=true,short=false,earlyRelease=false}={}){
 const hold=page.locator("#practiceHold"),p=practiceChallengeProfile(spell),meter=page.locator("#practiceMeter");
 await hold.waitFor({state:"visible"});
 let cdp=null;
 if(touch){try{cdp=await page.context().newCDPSession(page);}catch{}}
 const target=earlyRelease?p.charge.min+1:(p.charge.min+p.charge.max)/2;
 if(p.mode==="shield")await page.waitForFunction(()=>{const n=Number(document.querySelector("#practiceMeter")?.dataset.energy);return n>=4&&n<=14;},null,{timeout:30000});
 if(cdp){
  const b=await hold.boundingBox();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
 }else{await hold.focus();await page.keyboard.down("Enter");}
 try{
  if(short){await page.waitForTimeout(40);}
  else await page.waitForFunction(t=>Number(document.querySelector("#practiceMeter")?.dataset.energy)>=t,p.mode==="shield"?81:target,{timeout:30000});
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
export async function playPracticeChallenge(page,spell,{touch=true,onChargeError=null}={}){
 await page.locator("#practiceChallenge[open]").waitFor({state:"visible"});await aimPracticeByInput(page,spell,{touch});
 const p=practiceChallengeProfile(spell);
 if(p.mode==="reconstruction"){for(const piece of p.pieces){const slot=p.slots.find(s=>s.shape===piece.shape);await dragRepairPiece(page,piece.id,slot.id,{touch});}}
 else if(p.mode==="levitation"||p.mode==="shape"){
  const motion=page.locator("#practiceMotion");
  async function moveHeight(from,to){
   let cdp=null;if(touch){try{cdp=await page.context().newCDPSession(page);}catch{}}
   if(cdp){const b=await motion.boundingBox(),x=v=>b.x+12+(b.width-24)*v/100,y=b.y+b.height/2;
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x(from),y}]});
    for(let i=1;i<=16;i++){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x(from+(to-from)*i/16),y}]});await page.waitForTimeout(25);}
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();
   }else{await motion.focus();for(let i=0;i<Math.abs(to-from);i++)await page.keyboard.press(to>from?"ArrowRight":"ArrowLeft");}
  }
  if(p.mode==="shape"){await moveHeight(0,50);assert(Math.abs(Number(await motion.inputValue())-50)<=3);await page.locator("#practiceMotionCommit").tap();assert((await page.locator("#practiceMotionCommit").innerText()).includes("esfera"));await moveHeight(0,50);assert(Math.abs(Number(await motion.inputValue())-50)<=3);await page.locator("#practiceMotionCommit").tap();}
  else{await moveHeight(0,62);let height=Number(await motion.inputValue());assert(height>=55&&height<=69,"Aeris real elevation missed aro");
  await page.locator("#practiceMotionCommit").tap();assert((await page.locator("#practiceMotionCommit").innerText()).includes("retorno"));
  await moveHeight(height,0);assert(Number(await motion.inputValue())<=5,"Aeris return missed base");await page.locator("#practiceMotionCommit").tap();}
 }
 else if(p.mode==="translation")await movePracticeByInput(page,{touch});
 else if(p.mode==="charge"&&p.pulses===1&&onChargeError){
  // Retry only a confirmed, recoverable miss using another physical hold.
  await chargePracticeByInput(page,spell,{touch});
  const message=await page.locator("#practiceChallengeFeedback").textContent();
  if(await page.locator("#practiceChallenge").isVisible()&&/^Força (excessiva|insuficiente)/.test(message)){
   await onChargeError(message);
   await chargePracticeByInput(page,spell,{touch,earlyRelease:message.startsWith("Força excessiva")});
  }
 }
 else for(let pulse=0;pulse<p.pulses;pulse++)await chargePracticeByInput(page,spell,{touch});
 await page.locator("#practiceChallenge").waitFor({state:"hidden",timeout:20000});
}

export async function dragRepairPiece(page,piece,slot,{touch=true}={}){
 const p=page.locator('[data-piece="'+piece+'"]'),s=page.locator('[data-repair-slot="'+slot+'"]');await p.waitFor({state:"visible"});await s.waitFor({state:"visible"});
 let cdp=null;if(touch){try{cdp=await page.context().newCDPSession(page);}catch{}}
 if(cdp){const a=await p.boundingBox(),b=await s.boundingBox(),u={x:a.x+a.width/2,y:a.y+a.height/2},v={x:b.x+b.width/2,y:b.y+b.height/2};await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[u]});for(let i=1;i<=10;i++){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:u.x+(v.x-u.x)*i/10,y:u.y+(v.y-u.y)*i/10}]});await page.waitForTimeout(25);}await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 else {await p.click();await s.click();}
}
