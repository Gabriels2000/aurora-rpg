// Original locally painted atlas for the protected outdoor annexes. Texture
// gutters keep mipmaps inside their material cells; no CDN or licensed art.
import {academicPaintSample} from "./academic-material-paint.js";
import {thresholdSample} from "./threshold-surface-atlas.js";
export const ANNEX_ATLAS_W=512,ANNEX_ATLAS_H=256;
const kinds=["neutral","stone","flagstone","wood","grass","soil","water","metal"];
const clamp=v=>Math.max(0,Math.min(1,v));
export function annexUV(kind,u=.5,v=.5){
 if(kind==="neutral")return [20/ANNEX_ATLAS_W,64/ANNEX_ATLAS_H];
 if(kind==="leaf"||kind==="petal")return [(kind==="leaf"?48+clamp(u)*31:88+clamp(u)*31)/ANNEX_ATLAS_W,(4+clamp(v)*119)/ANNEX_ATLAS_H];
 const i=kinds.indexOf(kind);if(i<0)throw Error("Unknown annex surface");
 return [((i%4)*128+4+clamp(u)*119)/ANNEX_ATLAS_W,(Math.floor(i/4)*128+4+clamp(v)*119)/ANNEX_ATLAS_H];
}
function botanical(kind,u,v){
 const ridge=Math.exp(-Math.pow((u-.5)*19,2)),veins=Math.exp(-Math.pow(Math.sin(2*Math.PI*(v*8-Math.abs(u-.5)*1.6))*5,2));
 const edge=Math.pow(Math.abs(u-.5)*2,1.4),grain=Math.sin(u*147+v*89)*Math.cos(v*163-u*52);
 const value=kind==="leaf"?.73+.20*ridge+.11*veins-.11*edge+.045*grain:.75+.20*ridge+.12*Math.sin(Math.PI*v)-.11*edge+.035*grain;
 return Math.round(255*clamp(value));
}
function sample(kind,u,v){
 if(kind==="neutral")return 255;
 if(kind==="stone")return academicPaintSample("ashlar",u,v);
 if(kind==="flagstone")return academicPaintSample("flagstone",u,v);
 if(kind==="wood")return academicPaintSample("oak",u,v);
 if(kind==="metal")return thresholdSample("metal",u,v)[0];
 const t=2*Math.PI,cloud=Math.sin(t*(u*3+v*2+.24*Math.sin(v*t)))*Math.cos(t*(u*2-v*3));
 const fine=Math.sin(t*(u*27+v*31))*Math.cos(t*(u*19-v*23));
 const blades=Math.max(0,1-Math.abs(Math.sin(t*(u*23+v*5+.13*Math.sin(v*t*9))))/.24);
 let tone=kind==="grass"?.91+.09*cloud-.08*blades+.035*fine:kind==="soil"?.82+.12*cloud+.06*fine: .88+.10*Math.sin(t*(v*8+.21*Math.sin(u*t*4)))+.04*cloud;
 return Math.round(255*clamp(tone));
}
export function annexAtlasBytes(){
 const p=new Uint8Array(ANNEX_ATLAS_W*ANNEX_ATLAS_H*4);
 for(let y=0;y<ANNEX_ATLAS_H;y++)for(let x=0;x<ANNEX_ATLAS_W;x++){
  const k=kinds[Math.floor(y/128)*4+Math.floor(x/128)],b=k==="neutral"&&x>=44?botanical(x<84?"leaf":"petal",clamp((x-(x<84?48:88))/31),clamp((y-4)/119)):sample(k,clamp((x%128-4)/119),clamp((y%128-4)/119)),i=(y*ANNEX_ATLAS_W+x)*4;
  p.set([b,b,b,255],i);
 }
 return p;
}
