// Original, local seamless micro-materials. Shared between all objects in one
// loaded residence; the tint remains the canonical house palette.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
import {academicPaintSample} from "./academic-material-paint.js";
export function mountResidenceSurfaces(scene,house){
 const textures=[],scales=new Map();
 function assign(name,kind,materials,scale){
  const size=128,rgba=new Uint8Array(size*size*4),frac=x=>x-Math.floor(x);
  const hash=(x,y)=>{let k=Math.imul(x+67,0x45d9f3b)^Math.imul(y+83,0x119de1f3);k=Math.imul(k^(k>>>16),0x45d9f3b);return ((k^(k>>>16))>>>0)/4294967295;};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,n=hash(x,y)-.5;let shade=1;
   if(kind==="stone"){
    shade=academicPaintSample("ashlar",u,v)/255;
   }else if(kind==="stone-detail"){
    // Existing individually modeled blocks already have real mortar.
    // Rich mineral clouds and fine pitting, never a second painted joint.
    const smooth=t=>t*t*(3-2*t),noise=(freq)=>{const nx=u*freq,ny=v*freq,ix=Math.floor(nx),iy=Math.floor(ny),sx=smooth(frac(nx)),sy=smooth(frac(ny)),at=(a,b)=>hash((a+freq)%freq,(b+freq)%freq);return (at(ix,iy)*(1-sx)+at(ix+1,iy)*sx)*(1-sy)+(at(ix,iy+1)*(1-sx)+at(ix+1,iy+1)*sx)*sy;};
    const fissure=Math.max(0,1-Math.abs(Math.sin(2*Math.PI*(u*3+v*2+.23*Math.sin(v*6*Math.PI))))/.16);
    shade=.93+(noise(5)-.5)*.22+(noise(17)-.5)*.11+(noise(41)-.5)*.06-.09*fissure+(n<-.36?-.035:0);
   }else if(kind==="wood"){
    shade=academicPaintSample("oak",v,u)/255;
   }else{
    shade=academicPaintSample("woven",u,v)/255;
    if(kind==="rug"){
     const medallion=Math.abs(u-.5)+Math.abs(v-.5);
     if(Math.abs(medallion-.32)<.025||Math.abs(medallion-.42)<.014)shade*=.80;
     const edge=Math.min(u,1-u,v,1-v);
     if(Math.abs(edge-.055)<.012||Math.abs(edge-.11)<.007)shade*=.72;
     if(medallion<.23&&Math.abs(Math.sin(2*Math.PI*(u+v)*8)*Math.sin(2*Math.PI*(u-v)*8))>.8)shade*=.87;
    }
   }
   const i=(y*size+x)*4,b=Math.round(Math.max(0,Math.min(1,shade))*255);rgba[i]=rgba[i+1]=rgba[i+2]=b;rgba[i+3]=255;
  }
  const texture=RawTexture.CreateRGBATexture(rgba,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
  texture.name=house+"-local-"+name;texture.wrapU=texture.wrapV=Texture.WRAP_ADDRESSMODE;texture.anisotropicFilteringLevel=2;textures.push(texture);
  for(const m of materials){m.diffuseTexture=texture;scales.set(m,scale);}
 }
 function map(mesh,m,x,y,z){
  // Materials textured outside assign() (the hall's oak/brass CC0 maps)
  // still get world-scale UVs: per-face 0..1 UVs stretched one tile over
  // a 12m slab and packed it into a 5cm fillet. Same texture, even grain.
  const s=scales.get(m)??(m?.diffuseTexture?0.5:0);if(!s)return;
  const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind);if(!p||!n||!uv)return;
  for(let i=0,j=0;i<p.length;i+=3,j+=2){
   const ax=Math.abs(n[i]),ay=Math.abs(n[i+1]),az=Math.abs(n[i+2]);
   const px=p[i]+x,py=p[i+1]+y,pz=p[i+2]+z;
   if(ay>=ax&&ay>=az){uv[j]=px*s;uv[j+1]=pz*s;}
   else if(ax>az){uv[j]=pz*s;uv[j+1]=py*s;}else{uv[j]=px*s;uv[j+1]=py*s;}
  }
  mesh.setVerticesData(VertexBuffer.UVKind,uv,false);
 }
 return {assign,map,get count(){return textures.length;},dispose(){for(const t of textures)t.dispose();textures.length=0;}};
}
