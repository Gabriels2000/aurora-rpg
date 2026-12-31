// Original leaded-glass study. Left half is untouched white (clock face);
// right half is four small diamond-cut lancets, painted on existing panes.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
const W=256,H=128,clamp=v=>Math.max(0,Math.min(1,v));
export function lancetUV(u=.5,v=.5){return [(132+clamp(u)*119)/W,(4+clamp(v)*119)/H];}
export function lancetAtlasPixels(){
 const a=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=(y*W+x)*4;if(x<128){a.set([255,255,255,255],k);continue;}
  const u=clamp((x-132)/119),v=clamp((y-4)/119),border=Math.min(u,1-u,v,1-v);
  const main=Math.min(Math.abs(u-.5),Math.abs(v-.42),border);
  const diamond=Math.abs(Math.abs(u-.5)*2+Math.abs(v-.72)*3-.41);
  const diag=Math.abs(Math.abs(u-.5)*1.5+Math.abs(v-.22)*2.1-.30);
  const lead=main<.026||diamond<.035||diag<.033;
  if(lead){a.set([43,46,50,255],k);continue;}
  const uncut=.90+.10*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
  const grain=.97+.03*Math.sin(99*u+76*v);
  const palette=diamond<.41?[216,235,206]:diag<.30?[220,204,155]:v>.58?[255,230,191]:[238,211,164];
  a.set([Math.round(palette[0]*uncut*grain),Math.round(palette[1]*uncut*grain),Math.round(palette[2]*uncut*grain),255],k);
 }
 return a;
}
export function mapLancetUV(mesh,isPane){
 const uvs=mesh.getVerticesData(VertexBuffer.UVKind),uv=new Float32Array(mesh.getTotalVertices()*2);
 for(let i=0;i<uv.length;i+=2)uv.set(isPane?lancetUV(uvs?.[i],uvs?.[i+1]):[.25,.5],i);
 mesh.setVerticesData(VertexBuffer.UVKind,uv);
}
export function makeLancetAtlas(scene){
 const t=RawTexture.CreateRGBATexture(lancetAtlasPixels(),W,H,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name="Aurora • vitrais de chumbo e diamantes";t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;t.gammaSpace=false;return t;
}
