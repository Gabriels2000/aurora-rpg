// Original, local seamless micro-materials. Shared between all objects in one
// loaded residence; the tint remains the canonical house palette.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
export function mountResidenceSurfaces(scene,house){
 const textures=[],scales=new Map();
 function assign(name,kind,materials,scale){
  const size=128,rgba=new Uint8Array(size*size*4),frac=x=>x-Math.floor(x);
  const hash=(x,y)=>{let k=Math.imul(x+67,0x45d9f3b)^Math.imul(y+83,0x119de1f3);k=Math.imul(k^(k>>>16),0x45d9f3b);return ((k^(k>>>16))>>>0)/4294967295;};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,n=hash(x,y)-.5;let shade=1;
   if(kind==="stone"){
    const row=Math.floor(v*4),xx=u*3+(row%2)*.5,tx=frac(xx),ty=frac(v*4);
    const e=Math.min(tx,1-tx,ty,1-ty);
    shade=e<.014?.60:e<.032?.77:e<.048?.98:.91+(hash(Math.floor(xx)%3,row)-.5)*.12+n*.045+Math.sin(u*6*Math.PI+Math.sin(v*4*Math.PI))*Math.cos(v*6*Math.PI)*.027;
   }else if(kind==="stone-detail"){
    // Neutral, non-directional stone speckle for already constructed stone
    // blocks and floor tiles: no fake second set of mortar lines.
    // Tileable value noise instead of directional sinusoidal stripes.
    // Bilinear interpolation across a wrapped lattice removes the visible
    // diagonal moiré of the former repeating (u+v) term.
    const nx=u*7,ny=v*7,ix=Math.floor(nx),iy=Math.floor(ny),tx=frac(nx),ty=frac(ny),smooth=t=>t*t*(3-2*t),sx=smooth(tx),sy=smooth(ty);
    const at=(a,b)=>hash((a+7)%7,(b+7)%7),a=at(ix,iy)*(1-sx)+at(ix+1,iy)*sx,b=at(ix,iy+1)*(1-sx)+at(ix+1,iy+1)*sx;
    shade=.93+((a*(1-sy)+b*sy)-.5)*.09+n*.045;
   }else if(kind==="wood"){
    const board=Math.floor(v*4),ty=frac(v*4),edge=Math.min(ty,1-ty);
    shade=edge<.018?.64:edge<.032?.82:.92+(hash(board,4)-.5)*.12+Math.sin((v*35+Math.sin(u*Math.PI*4)*.15)*Math.PI*2)*.022+n*.04;
   }else{
    shade=.94+((x+y)%4<2?.025:-.025)+n*.035;
    if(kind==="rug"){const medallion=Math.abs(u-.5)+Math.abs(v-.5);if(Math.abs(medallion-.32)<.025||Math.abs(medallion-.42)<.014)shade*=.83;}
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
