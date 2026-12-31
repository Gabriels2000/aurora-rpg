// Diretoria and Secretaria lofts. Height comes from x/z plus one flag.
// The flag is not a second coordinate: the same numbers reload the same step.
// Tall stacks stay solid. The tested corridor at z=-17.05 is not on this path.
import {offices} from "./administrative-wings.js";

const TALL=new Set(["library","files"]);
function tall(x,z){
  for(const o of offices){
    if(Math.sign(x)!==o.side)continue;
    for(const f of o.furniture){
      if(!TALL.has(f.kind))continue;
      const b=f.bounds;
      if(x>=b.minX-.15&&x<=b.maxX+.15&&z>=b.minZ-.15&&z<=b.maxZ+.15)return true;
    }
  }
  return false;
}
export function officeLoftHeight(x,z){
  if(![x,z].every(Number.isFinite))return null;
  const ax=Math.abs(x);
  if(Math.abs(z+18.6)<=.42&&ax>=34.95&&ax<=38.9){
    const t=Math.max(0,Math.min(1,(38.6-ax)/(8*.42)));
    return .2+t*8*.37;
  }
  if(Math.abs(ax-35.24)<=.55&&z<=-18.15&&z>=-22.55){
    const t=Math.max(0,Math.min(1,(-18.6-z)/(-22.45+18.6)));
    return 3.16+t*.30;
  }
  if(ax>=27.4&&ax<=38.5&&z<=-22.3&&z>=-24.5&&!tall(x,z))return 3.48;
  return null;
}
// skip: this step is not the loft. blocked: the loft refuses it. ok: take it.
export function officeLoftStep(on,x,z,nx,nz){
  if(![x,z,nx,nz].every(Number.isFinite)||Math.hypot(nx-x,nz-z)>.46)return {kind:on?"blocked":"skip"};
  const next=officeLoftHeight(nx,nz),here=officeLoftHeight(x,z);
  if(!on){
    if(next!==null&&next<.5&&Math.abs(nz+18.6)<=.42&&Math.abs(Math.abs(nx)-38.5)<.95)return {kind:"ok",on:true,y:next};
    if(next!==null&&next>=.5)return {kind:"blocked"};
    return {kind:"skip"};
  }
  if(next!==null&&here!==null&&Math.abs(next-here)<=.42)return {kind:"ok",on:true,y:next};
  if(next===null&&here!==null&&here<.5)return {kind:"ok",on:false,y:0};
  return {kind:"blocked"};
}
