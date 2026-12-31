import {waitMovementReady} from "./movement-ready.mjs";
export function rhythmTouch(p,ctx,read){
async function rhythmInputReady(){
 await waitMovementReady(p);
 await p.waitForFunction(()=>{const d=window.__auroraDebug;return !!d&&!d.getCameraModeStatus()?.transition&&!document.getElementById("technicalHud")?.open;},undefined,{timeout:20000,polling:50});
 const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);
 await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,frame,{timeout:15000,polling:50});
 await waitMovementReady(p);
}
// A pointer can remain deflected between the last sample and touchEnd.
// Check the actual stopping position before accepting a waypoint. All
// corrections share the original 45 s deadline and never repeat a tap.
async function walk(x,z){
 await rhythmInputReady();
 const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox();
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 const start=Date.now();
 let held=false,best=Infinity,stalled=0;
 try{
  while(Date.now()-start<45000){
   const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);
   if(dist<.12){
    if(!held)return;
    await send("touchEnd",[]);held=false;
    await rhythmInputReady();
    continue;
   }
   if(dist<best-.012){best=dist;stalled=0;}
   else if(++stalled>45)throw Error("route stuck "+JSON.stringify({x,z,q}));
   if(!held){await send("touchStart",[{x:cx,y:cy,id:1}]);held=true;}
   const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist;
   const amp=Math.min(.90,.23+dist*(dist<1.2?.27:.66));
   await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);
   await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
  }
  throw Error("route timeout "+JSON.stringify({x,z,best,stalled,player:await read()}));
 }finally{if(held)await send("touchEnd",[]);await cdp.detach();}
}
return {walk,rhythmInputReady};
}
