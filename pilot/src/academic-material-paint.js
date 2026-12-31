// Original, tileable painted material study for all academic sectors.
// The same four 128² RGBA textures and existing material batches are kept.
// Broad sculpted values remain legible in a distant diorama; micrograin
// becomes visible only at the close camera with the existing mip chain.
export const ACADEMIC_MATERIAL_SIZE=128;
const tau=Math.PI*2,fract=x=>x-Math.floor(x),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const hash=(x,y)=>{let n=Math.imul(x+41,0x45d9f3b)^Math.imul(y+73,0x119de1f3);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295;};
const mod=(x,n)=>(x%n+n)%n;
function noise(u,v,n){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=fract(x),b=fract(y),s=a*a*(3-2*a),t=b*b*(3-2*b),h=(x,y)=>hash(mod(x,n),mod(y,n));return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t;}
const ridge=(v,w)=>Math.max(0,1-Math.abs(v)/w);
export function academicPaintSample(kind,u,v){
 u=fract(u);v=fract(v);
 const cloud=noise(u,v,5)-.5,grain=noise(u,v,40)-.5,pores=noise(u,v,24)-.5,distress=noise(u,v,13)-.5;
 let tone;
 if(kind==="ashlar"||kind==="flagstone"){
  const wall=kind==="ashlar",rows=wall?6:3,cols=wall?4:3,yy=v*rows+.025*Math.sin(tau*u*cols),row=Math.floor(yy),xx=u*cols+(wall?row%2*.5:0)+.024*Math.sin(tau*v*rows);
  const tx=fract(xx),ty=fract(yy),cell=hash(mod(Math.floor(xx),cols),mod(row,rows))-.5,edge=Math.min(tx,1-tx,ty,1-ty);
  const chip=(noise(u,v,19)-.5)*.037;
  const joint=edge+chip;
  if(joint<.025) tone=.44+cloud*.14+grain*.09;
  else if(joint<.065) tone=.62+.28*(joint-.025)/.04+distress*.13;
  else{
   const bevel=(tx<.12?.085:tx>.88?-.11:0)+(ty<.12?.095:ty>.88?-.13:0);
   const seam=ridge(Math.sin(tau*(u*3+v*2+.22*Math.sin(tau*v*3)+.27*Math.sin(tau*u*2))),.13);
   const pit=pores<-.29?-.07:0;
   tone=.89+cell*.16+cloud*.15+distress*.08+grain*.065+pit+bevel-seam*.08;
   if(wall)tone-=.055*Math.max(0,(ty-.72)/.28)*(.5+cloud);
  }
 }else if(kind==="oak"){
  const board=Math.floor(u*6),tx=fract(u*6),edge=Math.min(tx,1-tx);
  const y=fract(v+.45-.76*hash(board,2))-.5,knot=Math.hypot((tx-.46)*1.8,y*4.3);
  const knotWeight=board%2===0?Math.max(0,1-knot/.58):0;
  const fiber=tx*7+.20*Math.sin(tau*v)+.075*Math.sin(tau*(3*v+tx))+.24*knotWeight;
  const broad=ridge(Math.sin(tau*fiber),.48),fine=ridge(Math.sin(tau*(fiber*3+v)),.30);
  const growth=ridge(Math.sin(knot*55),.32)*knotWeight;
  tone=edge<.028?.48:edge<.062?.72:.97+(hash(board,1)-.5)*.12+.07*cloud-.17*broad-.05*fine-.26*growth-.05*knotWeight+.055*grain;
 }else{
  // Warp/weft, subtle emboss and neutral grain preserve house colours.
  const warp=.025*Math.sin(tau*u*32),weft=.025*Math.cos(tau*v*32),diamond=.018*Math.cos(tau*(u+v)*16);
  tone=.94+warp+weft+diamond+.035*distress+.035*grain;
 }
 return Math.round(255*clamp(tone,.32,1));
}
const cache=new Map();
export function academicPaintPixels(kind){
 if(!["ashlar","flagstone","oak","woven"].includes(kind))throw new Error("Unknown academic material");
 if(cache.has(kind))return cache.get(kind);
 const size=ACADEMIC_MATERIAL_SIZE,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const shade=academicPaintSample(kind,x/size,y/size),i=(y*size+x)*4;pixels.set([shade,shade,shade,255],i);}
 cache.set(kind,pixels);return pixels;
}
