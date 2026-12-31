// Local hand-painted relief for the scenic garden facade. Neutral slot is
// intentionally solid white, so the existing decorative panes and fittings
// retain their vertex palette. No downloadable asset or shader extension.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
export const DISTANT_MASONRY_SIZE=512;
const clamp=v=>Math.max(0,Math.min(1,v)),fract=v=>v-Math.floor(v);
// The old 256² white quadrant was mostly unused. Retain a safe white
// 64² swatch and carve additional close-surface tiles inside that existing
// allocation. The other three large masonry/roof cells remain 256².
const CELL={neutral:[0,0,64],metal:[64,0,64],wood:[128,0,128],foliage:[0,128,128],stoneClose:[128,128,128],wall:[256,0,256],tower:[0,256,256],slate:[256,256,256]};
export function distantMasonryUV(kind,u,v){
 if(kind==="grandWall")return [(4+clamp(u)*119)/512,(68+clamp(v)*55)/512];
 const [x,y,size]=CELL[kind];if(kind==="neutral")return [(x+size/2)/512,(y+size/2)/512];
 const pad=size>=128?8:4;return [(x+pad+clamp(u)*(size-2*pad-1))/512,(y+pad+clamp(v)*(size-2*pad-1))/512];
}
const noise=(a,b)=>fract(Math.sin(a*127.1+b*311.7)*43758.5453);
export function distantMasonrySample(kind,u,v){
 if(kind==="neutral")return 255;
 if(kind==="grandWall"){
  // A whole storey reads as carved vertical bays at the panoramic scale.
  // Painted mortar, pilaster ribs, recessed frieze, and worn gold-grey
  // highlight: macro variation survives mipmaps without additional geometry.
  const T=Math.PI*2,edge=Math.min(v,1-v),bay=Math.abs(fract(u*4+.5)-.5);
  const base=distantMasonrySample("wall",u,v)/255;
  const pilaster=bay<.038?.20:bay<.065?-.23:0;
  const band=edge<.035?-.20:edge<.075?.15:edge<.12?-.07:0;
  const inset=v>.19&&v<.78?-.055*Math.sin(T*u*4)**2:0;
  const carving=v>.82&&v<.90?.10*Math.cos(T*u*20):0;
  return Math.round(255*clamp(base*.91+pilaster+band+inset+carving+.035*Math.sin(T*(3*u+v))));
 }
 const T=Math.PI*2,grain=Math.sin(T*(17*u+13*v))*Math.cos(T*(19*v-11*u));
 const seam=Math.pow(Math.max(0,1-Math.abs(Math.sin(T*(2*u+v*.45+Math.sin(T*v)*.20)))*8),3);
 if(kind==="stoneClose"){
  const mineral=Math.sin(T*(2*u+3*v))*Math.cos(T*(3*v-u)),chips=Math.sin(T*(7*u-3*v))*Math.sin(T*(5*v+u)),fine=grain*.035;
  return Math.round(255*clamp(.87+.11*mineral+.065*chips+.06*seam+fine-.09*Math.pow(Math.max(0,1-Math.abs(mineral+.48)*5),2)));
 }
 if(kind==="wood"){
  const bend=.25*Math.sin(T*v)+.08*Math.sin(T*(3*v+u)),band=Math.sin(T*(6*u+bend)),fine=Math.sin(T*(18*u+v*.2+bend));
  const knot=Math.pow(Math.max(0,Math.cos(T*(u*2+v*.75+.22*Math.sin(T*v)))),9);
  return Math.round(255*clamp(.86+.08*band+.055*fine-.10*knot+.025*grain));
 }
 if(kind==="metal"){
  const brush=Math.sin(T*(13*v+.22*Math.sin(T*u)))*Math.cos(T*(3*u+2*v));
  const patina=Math.sin(T*(u+v*2))*Math.sin(T*(2*u-v));
  return Math.round(255*clamp(.88+.07*brush+.08*patina+.055*grain));
 }
 if(kind==="foliage"){
  const leafVein=Math.pow(Math.max(0,1-Math.abs(Math.sin(T*(3*u+Math.abs(v-.5)*.8)))*7),2);
  const branch=Math.pow(Math.max(0,1-Math.abs(Math.sin(T*(4*v-2*Math.abs(u-.5))))*6),2);
  const field=Math.sin(T*(2*u+v))*Math.sin(T*(2*v-u));
  return Math.round(255*clamp(.84+.105*field+.09*leafVein+.055*branch+.026*grain));
 }
 const rows=kind==="wall"?6:kind==="tower"?28:10,cols=kind==="wall"?18:kind==="tower"?10:20;
 const y=v*rows,row=Math.floor(y),x=u*cols+(row%2)*.5,col=Math.floor(x),fy=fract(y),fx=fract(x);
 // Recessed joints and bevel catchlights make masonry read at a distance.
 // Keep the mortar contrast broad enough to survive mipmaps, rather than
 // simulate hundreds of tiny brick-edge meshes.
 const joint=Math.min(fx,1-fx),edge=Math.min(fy,1-fy);
 const mineral=Math.sin(T*(fx*.62+fy*.45+noise(col,row)))*Math.cos(T*(fy*.68-fx*.23));
 const weather=Math.pow(Math.max(0,1-Math.abs(Math.sin(T*(fx*.9+fy*.27+noise(col+1,row))))*6),2);
 const shade=.845+.15*noise(col,row)+.045*mineral-.045*weather+.018*grain;
 const bevel=(fy>.07&&fy<.19?.09:0)+(fx>.035&&fx<.09?.035:0);
 const recess=(edge<.065?.27:0)+(joint<.027?.18:0)+(fy>.85?.06:0);
 const tint=kind==="slate"?.90:1;
 return Math.round(255*clamp((shade+bevel-recess)*tint));
}
let bytes;
export function distantMasonryPixels(){
 if(bytes)return bytes;
 bytes=new Uint8Array(512*512*4);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const kind=x<128&&y>=64&&y<128?"grandWall":x>=256?(y>=256?"slate":"wall"):y>=256?"tower":y>=128?(x>=128?"stoneClose":"foliage"):x>=128?"wood":x>=64?"metal":"neutral";
   if(kind==="grandWall"){
    const c=distantMasonrySample(kind,clamp((x-4)/119),clamp((y-68)/55)),i=(y*512+x)*4;
    bytes.set([c,c,c,255],i);continue;
   }
   const [ox,oy,size]=CELL[kind],pad=size>=128?8:4;
   // Clamp padding to the cell's edge colour; neutral at centre remains white.
   const c=distantMasonrySample(kind,clamp((x-ox-pad)/(size-2*pad-1)),clamp((y-oy-pad)/(size-2*pad-1))),i=(y*512+x)*4;
   bytes.set([c,c,c,255],i);
 }
 return bytes;
}
export function mapDistantMasonryUV(mesh,kind){
 const facade=kind==="grandWall",norm=facade?mesh.getVerticesData(VertexBuffer.NormalKind):null;
 const uv=mesh.getVerticesData(VertexBuffer.UVKind);
 const next=new Float32Array(mesh.getTotalVertices()*2);
 for(let i=0;i<next.length;i+=2){const [u,v]=distantMasonryUV(facade&&Math.abs(norm?.[i/2*3+2]??0)<.9?"wall":kind,uv?.[i]??.5,uv?.[i+1]??.5);next[i]=u;next[i+1]=v;}
 mesh.setVerticesData(VertexBuffer.UVKind,next);
}
export function makeDistantMasonryAtlas(scene){
 const t=RawTexture.CreateRGBATexture(distantMasonryPixels(),512,512,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name="Aurora • cantaria distante pintada";t.gammaSpace=false;t.hasAlpha=false;t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;
 t.anisotropicFilteringLevel=2;return t;
}

// Exterior local materials consume the already-resident scenic atlas, no
// extra image, material or draw. Explicit finish labels prevent changing
// lantern glass, water, paper or original painted insignia.
export function exteriorFinishKind(key,mesh){
 if(/^(wood|cedar)$/.test(key))return "wood";
 if(/^(iron|gold|brass|bronze)$/.test(key))return "metal";
 if(/^(slate|slate2)$/.test(key))return "slate";
 if(/^(moss|soil|leaf[234]?|flower[23]?|shade)$/.test(key))return "foliage";
 if(/^(stone[234]?|stoneWarm|path|cut|trim)$/.test(key)){
  const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind);
  // Large architectural wall faces get courses; each flush flagstone and
  // carved trim uses the mineral grain tile without a fabricated grid.
  let lo=Infinity,hi=-Infinity;for(let i=1;i<p.length;i+=3){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i]);}
  return key==="stone"&&hi-lo>2.2&&n?.some((v,i)=>i%3===1&&Math.abs(v)<.1)?"wall":"stoneClose";
 }
 return "neutral";
}
export function mapExteriorFinish(mesh,key){mapDistantMasonryUV(mesh,exteriorFinishKind(key,mesh));return mesh;}
