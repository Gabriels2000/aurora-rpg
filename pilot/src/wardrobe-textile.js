import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";

// One local swatch for the whole population pool. A white selvage leaves
// faces, books, eyes and metal at their authored vertex colours.
const size=128,width=256;
export function wardrobePixels(){
 const pixels=new Uint8Array(width*size*4).fill(255);
 for(let row=12;row<size-4;row++){
  for(let col=4;col<size-4;col++){
   const bias=(col+row)%6,thread=(col*37+row*19+row*col)%11;
   const value=219+thread+(bias<2?21:0)+(row%2?0:4);
   const i=(row*width+col)*4;
   pixels[i]=value;pixels[i+1]=value;pixels[i+2]=value+1;
  }
 }
 // Preserve the complete original Codex/Muse fabric swatch in the left
 // 128×128 pixels. The right half adds leather and smooth hair shading.
 for(let y=4;y<124;y++)for(let x=132;x<252;x++){
   if(y>=60&&y<68)continue;
   const u=(x-132)/119,v=(y%64)/63;
   const line=(a,b)=>Math.exp(-Math.pow(a/b,2));
   let shade;
   if(y<60){
     // Subtle grain, toe burnish and a fine seam, not a harsh checkered shoe.
     const grain=Math.sin(x*.58+y*.71)*Math.sin(x*.33-y*.92);
     const seam=line(v-.79-.035*Math.sin(u*5),.038);
     shade=237+grain*6-seam*24+line(v-.38,.22)*9;
   }else{
     // Curved, irregular strand highlights kept within the authored hair hue.
     const curve=u*7+.29*Math.sin(v*5+u*2)+.14*Math.sin(v*9);
     shade=239+10*Math.sin(curve*Math.PI*2)-16*line(Math.sin(curve*Math.PI),.23)-10*line(v-.90,.14);
   }
   const i=(y*width+x)*4,val=Math.round(Math.max(188,Math.min(255,shade)));
   pixels[i]=pixels[i+1]=pixels[i+2]=val;
 }
 return pixels;
}
export function weave(scene){
 const t=RawTexture.CreateRGBATexture(wardrobePixels(),width,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name="Aurora · sarja, couro e cabelo";t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;
 return t;
}

// Assign before batching so a template restored into a reused staff slot
// keeps exactly the same fabric mapping. Fold the seam at front and back.
export function dress(parts){
 for(const part of parts){
  const uv=new Float32Array(2*part.getTotalVertices());
  const cloth=["robe","shoulder yoke","sleeve","under collar","cuff"].includes(part.name);
  const leather=["boot","rounded toe"].includes(part.name),hair=part.name==="sculpted hair";
  if(cloth||leather||hair){
   const p=part.getVerticesData(VertexBuffer.PositionKind);
   const {minimum,maximum}=part.getBoundingInfo().boundingBox;
   for(let i=0,j=0;i<p.length;i+=3,j+=2){
    const u=.05+.9*Math.atan2(Math.abs(p[i]),p[i+2])/Math.PI;
    const v=.12+.82*(p[i+1]-minimum.y)/Math.max(.0001,maximum.y-minimum.y);
    uv[j]=cloth?u*.5:.5+u*.5;
    uv[j+1]=cloth?v:leather?.035+v*.405:.535+v*.405;
   }
  }
  part.setVerticesData(VertexBuffer.UVKind,uv);
 }
 return parts;
}
