// Original periodic painted water. No render target, extra geometry, lights,
// translucent layers, physics, or shader plugin. Move one existing material's
// UV transformation at most 10 Hz, only near a loaded water surface.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
export const WATER_TILE_SIZE=128;
const TAU=2*Math.PI,clamp=v=>Math.max(0,Math.min(1,v)),fract=v=>v-Math.floor(v);
const ridge=(v,w)=>Math.max(0,1-Math.abs(v)/w);
export const WATER_FLOW_PROFILES=Object.freeze({
 canal:Object.freeze({u:.008,v:-.085}),lake:Object.freeze({u:.012,v:-.017}),fountain:Object.freeze({u:0,v:-.065})
});
export function waterSample(kind,u,v){
 // Integer wave frequencies make both edges periodic. A curved bright
 // broken streak over subdued blue-green changes under the moving UVs.
 const x=TAU*u,y=TAU*v;
 const warp=.36*Math.sin(x*2+y)+.19*Math.sin(x-y*2);
 const lakePhase=2*x+3*y+.8*Math.sin(x+2*y)+.25*Math.sin(3*x-y);
 const wave=kind==="lake"?Math.sin(lakePhase)+.29*Math.sin(5*x-3*y+.5*warp):Math.sin(2*x+7*y+warp)+.55*Math.sin(5*x+3*y);
 const glint=kind==="lake"?ridge(Math.sin(lakePhase+.21*Math.sin(2*x-y)),.18)*(.6+.4*Math.sin(x-y)):ridge(Math.sin(2*x+7*y+warp),.18);
 const diff=.5+.5*Math.sin(x*8-y*5+.25*warp);
 const amount=clamp(.77+.09*wave+.11*glint-.025*diff);
 // Sparse painted amber crests on the lake/fountain echo the existing warm
 // lanterns. No reflection target, light, material, extra sampler or alpha.
 const warm=kind==="canal"?0:glint*ridge(Math.sin(3*x-2*y+.45*warp),.22)*.15;
 return [Math.round(255*clamp(amount*.91+warm)),Math.round(255*clamp(amount*.98+warm*.34)),Math.round(255*clamp(amount-warm*.22))];
}
export function waterTileBytes(kind){
 if(!WATER_FLOW_PROFILES[kind])throw Error("Unknown water profile");
 const a=new Uint8Array(WATER_TILE_SIZE**2*4);
 for(let y=0;y<WATER_TILE_SIZE;y++)for(let x=0;x<WATER_TILE_SIZE;x++){
  const i=(y*WATER_TILE_SIZE+x)*4;a.set([...waterSample(kind,x/WATER_TILE_SIZE,y/WATER_TILE_SIZE),255],i);
 }
 return a;
}
// Re-map only the existing water surfaces before merging. A fountain maps
// radius to V (rings moving outward), with constant U to avoid polar seams.
// The canals all run along Z, while lake wavelengths are broader and slow.
export function mapWaterUV(mesh,kind){
 const pos=mesh.getVerticesData(VertexBuffer.PositionKind),uv=new Float32Array(pos.length/3*2);
 const ox=mesh.position.x,oz=mesh.position.z;
 for(let i=0,j=0;i<pos.length;i+=3,j+=2){
  const x=pos[i],z=pos[i+2];
  if(kind==="fountain"){uv[j]=.37;uv[j+1]=Math.hypot(x,z)/1.05;}
  else if(kind==="lake"){uv[j]=(x+ox)/4.2;uv[j+1]=(z+oz)/4.2;}
  else{uv[j]=(x+ox)/2.5;uv[j+1]=(z+oz)/3.2;}
 }
 mesh.setVerticesData(VertexBuffer.UVKind,uv);return mesh;
}
export function waterNearby(position,sources,margin=12){
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return false;
 return sources.some(s=>Math.hypot(Math.max(0,Math.abs(position.x-s.x)-s.w/2),Math.max(0,Math.abs(position.z-s.z)-s.d/2))<=margin);
}
let cached={};
export function createWaterMotion(scene,material,kind){
 const profile=WATER_FLOW_PROFILES[kind];if(!profile)throw Error("Unknown water profile");
 const tex=RawTexture.CreateRGBATexture(cached[kind]??(cached[kind]=waterTileBytes(kind)),WATER_TILE_SIZE,WATER_TILE_SIZE,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 tex.name="Aurora • água animada "+kind;tex.gammaSpace=true;tex.hasAlpha=false;tex.wrapU=Texture.WRAP_ADDRESSMODE;tex.wrapV=Texture.WRAP_ADDRESSMODE;
 // Shared existing StandardMaterial or PBRMaterial; no shader variants for
 // extra water effects. Keep the base colour and all mesh vertex colours.
 if("albedoTexture" in material)material.albedoTexture=tex;else material.diffuseTexture=tex;
 let last=null,phaseU=0,phaseV=0,updates=0,active=false,disposed=false;
 function update(now=performance.now(),visible=true){
  if(disposed)return;active=!!visible;
  if(!active||!Number.isFinite(now)){last=null;return;}
  if(last===null){last=now;return;}
  const elapsed=now-last;if(elapsed<100)return;last=now;
  const dt=Math.min(.25,elapsed/1000);phaseU=fract(phaseU+profile.u*dt);phaseV=fract(phaseV+profile.v*dt);
  tex.uOffset=phaseU;tex.vOffset=phaseV;updates++;
 }
 return {update,snapshot:()=>({kind,active,updates,u:phaseU,v:phaseV,textureMiB:1/12,lights:0}),dispose(){if(disposed)return;disposed=true;active=false;if(material.diffuseTexture===tex)material.diffuseTexture=null;if(material.albedoTexture===tex)material.albedoTexture=null;tex.dispose();}};
}
