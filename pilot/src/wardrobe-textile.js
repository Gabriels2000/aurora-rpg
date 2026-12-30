import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";

// One local swatch for the whole population pool. A white selvage leaves
// faces, books, eyes and metal at their authored vertex colours.
const size=128;
export function weave(scene){
 const pixels=new Uint8Array(size*size*4).fill(255);
 for(let row=12;row<size-4;row++){
  for(let col=4;col<size-4;col++){
   const bias=(col+row)%6,thread=(col*37+row*19+row*col)%11;
   const value=219+thread+(bias<2?21:0)+(row%2?0:4);
   const i=(row*size+col)*4;
   pixels[i]=value;pixels[i+1]=value;pixels[i+2]=value+1;
  }
 }
 const t=RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name="Aurora · sarja diagonal";t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;
 return t;
}

// Assign before batching so a template restored into a reused staff slot
// keeps exactly the same fabric mapping. Fold the seam at front and back.
export function dress(parts){
 for(const part of parts){
  const uv=new Float32Array(2*part.getTotalVertices());
  if(["robe","shoulder yoke","sleeve","under collar","cuff"].includes(part.name)){
   const p=part.getVerticesData(VertexBuffer.PositionKind);
   const {minimum,maximum}=part.getBoundingInfo().boundingBox;
   for(let i=0,j=0;i<p.length;i+=3,j+=2){
    uv[j]=.05+.9*Math.atan2(Math.abs(p[i]),p[i+2])/Math.PI;
    uv[j+1]=.12+.82*(p[i+1]-minimum.y)/(maximum.y-minimum.y);
   }
  }
  part.setVerticesData(VertexBuffer.UVKind,uv);
 }
 return parts;
}
