// Original hand-painted local material tiles for the ancient archive.
// Repeating world-scale stone/oak and one UV-local spine tile, all opaque.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),fract=x=>x-Math.floor(x);
function hash(x,y){let h=Math.imul(x+37,0x45d9f3b)^Math.imul(y+101,0x119de1f3);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295;}
function noise(u,v,n){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),s=fract(x),t=fract(y),a=s*s*(3-2*s),b=t*t*(3-2*t),h=(x,y)=>hash((x%n+n)%n,(y%n+n)%n);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;}
const ridge=(a,w)=>Math.max(0,1-Math.abs(a)/w);
export const FORBIDDEN_SURFACE_SIZES=Object.freeze({oak:256,stone:256,book:128});
export function forbiddenSurfaceTone(kind,u,v){
 if(kind==="book"){
  // White neutral stripe preserves furniture, loose paper and the flying
  // books; every shelf-spine uses only the authored lower cell.
  if(v>.90)return [255,255,255];
  v=clamp(v/.86);const edge=Math.min(u,1-u),paper=.92+(noise(u,v,22)-.5)*.09;
  const binding=edge<.045?.55:edge<.085?.76:1;
  const rib=[.10,.19,.78,.87].some(a=>Math.abs(v-a)<.014);
  const panel=v>.34&&v<.64&&u>.18&&u<.82;
  const line=panel&&([.41,.47,.53,.59].some(a=>Math.abs(v-a)<.010))&&u>.27&&u<.73;
  const tone=clamp(paper*binding*(rib?.64:line?.60:panel?.82:1),.35,1);
  return [Math.round(tone*255),Math.round(tone*251),Math.round(tone*240)];
 }
 u=fract(u);v=fract(v);
 let tone;
 if(kind==="oak"){
  const wave=u+.027*Math.sin(TAU*v)+.014*Math.sin(TAU*(v*3+u));
  const grain=ridge(Math.sin(TAU*(wave*8+.08*Math.sin(TAU*v))),.38);
  const fine=ridge(Math.sin(TAU*(wave*28+v)),.34);
  const knot=Math.hypot((u-.42)*2.3,(v-.56)*.52),knotRing=ridge(Math.sin(knot*85),.43)*Math.max(0,1-knot/.23);
  tone=.99-(noise(u,v,6)*.14)-.31*grain-.09*fine-.24*knotRing+(noise(u,v,40)-.5)*.045;
 }else{
  const cloud=noise(u,v,5),secondary=noise(u,v,13),fine=noise(u,v,52);
  const vein=ridge(Math.sin(TAU*(u*3+v*2+.28*Math.sin(TAU*(v+u))+.16*Math.sin(TAU*u*3))),.19);
  tone=.65+.33*cloud+.10*(secondary-.5)-.17*vein+.09*(fine-.5);
 }
 const c=Math.round(clamp(tone,.40,1)*255);
 return kind==="oak"?[c,Math.round(c*.97),Math.round(c*.93)]:[c,Math.round(c*.99),Math.round(c*.98)];
}
export function forbiddenSurfaceBytes(kind,size=FORBIDDEN_SURFACE_SIZES[kind]){
 const pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)pixels.set([...forbiddenSurfaceTone(kind,x/size,y/size),255],(y*size+x)*4);
 return pixels;
}
export function mountForbiddenSurfaces(scene,{wood,stone,paper,wine,green}){
 const textures=Object.entries(FORBIDDEN_SURFACE_SIZES).map(([kind,size])=>{
  const tex=RawTexture.CreateRGBATexture(forbiddenSurfaceBytes(kind),size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);tex.name="forbidden-original-"+kind;tex.wrapU=tex.wrapV=kind==="book"?Texture.CLAMP_ADDRESSMODE:Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=2;return tex;
 });
 wood.diffuseTexture=textures[0];stone.diffuseTexture=textures[1];for(const m of [paper,wine,green])m.diffuseTexture=textures[2];
 function map(mesh,m,x,y,z,{spine=false,core=false,horizontal=true}={}){
  if(![wood,stone,paper,wine,green].includes(m))return;
  const p=mesh.getVerticesData(VertexBuffer.PositionKind),normal=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind);if(!p||!normal||!uv)return;
  const rgb=core?new Float32Array(p.length/3*4):null;
  for(let i=0,j=0;i<p.length;i+=3,j+=2){
   if(m===wood||m===stone){
    const ax=Math.abs(normal[i]),ay=Math.abs(normal[i+1]),az=Math.abs(normal[i+2]),px=p[i]+x,py=p[i+1]+y,pz=p[i+2]+z;
    if(ay>=ax&&ay>=az){uv[j]=px*(m===wood?1.15:.75);uv[j+1]=pz*(m===wood?.62:.75);}
    else if(ax>az){uv[j]=pz*(m===wood?1.55:.75);uv[j+1]=py*(m===wood?.65:.75);}
    else{uv[j]=px*(m===wood?1.55:.75);uv[j+1]=py*(m===wood?.65:.75);}
    if(rgb){const c=(horizontal?az:ax)>.8?.52:ay>.8?.82:.94;rgb.set([c,c,c,1],i/3*4);}
   }else if(spine){uv[j]=.025+clamp(uv[j])*.95;uv[j+1]=.025+clamp(uv[j+1])*.82;}
   else{uv[j]=.5;uv[j+1]=.96;}
  }
  mesh.setVerticesData(VertexBuffer.UVKind,uv,false);if(rgb)mesh.setVerticesData(VertexBuffer.ColorKind,rgb,false,4);
 }
 // Preserve the uncoloured base wood vertices when merging with recessed
 // cores. Babylon's merge needs a consistent COLOR stream per material.
 function neutralWood(mesh){if(!mesh.isVerticesDataPresent(VertexBuffer.ColorKind))mesh.setVerticesData(VertexBuffer.ColorKind,new Float32Array(mesh.getTotalVertices()*4).fill(1),false,4);}
 return {map,neutralWood,count:textures.length,dispose(){textures.forEach(t=>t.dispose());}};
}
