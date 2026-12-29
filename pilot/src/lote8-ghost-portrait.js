// Q24 only. Original 4-frame 1024x256 atlas, no downloaded media/canvas/API.
// Same character in every frame, tiny blink and pose change, no animated light.
import {Color3,Mesh,MeshBuilder,RawTexture,StandardMaterial,Texture,TransformNode,VertexBuffer} from "@babylonjs/core";
const W=1024,H=256,S=256;
export function buildOdranPortraitAtlas(){
 const out=new Uint8Array(W*H*4);
 const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
 for(let f=0;f<4;f++)for(let y=0;y<H;y++)for(let x=0;x<S;x++){
  const sway=[0,2,-1,0][f],px=x-sway,py=y;
  const radial=Math.max(0,1-Math.hypot((x-128)/180,(y-110)/185));
  const grain=((x*17+y*13+x*y*3)%11)-5;
  let c=[24+radial*22+grain*.45,34+radial*27+grain*.42,40+radial*28+grain*.40];
  // Painted architectural halo and jacket, not a historical likeness.
  if(Math.abs(Math.hypot((x-128)*.91,(y-98))-76)<1.5)c=[91,78,48];
  if(ellipse(px,py,128,228,95,82))c=[40,58,64];
  if(ellipse(px,py,128,225,80,70))c=[58,77,81];
  if(py>157&&Math.abs(px-128)<(py-154)*.56)c=[94,111,108];
  if(py>180&&Math.abs(px-128)<8)c=[143,116,66];
  if(ellipse(px,py,128,106,54,68))c=[42,43,42];
  if(ellipse(px,py,128,114,43,56))c=[174,158,124];
  if(ellipse(px,py,121,119,34,47))c=[197,178,139];
  if(ellipse(px,py,128,72,46,32)&&py<88+Math.abs(px-128)*.20)c=[66,66,59];
  if(ellipse(px,py,90,105,12,32)||ellipse(px,py,165,105,12,28))c=[70,69,62];
  if(ellipse(px,py,115,109,10,f===1?1.3:3.2)||ellipse(px,py,143,109,10,f===1?1.3:3.2))c=[45,54,54];
  if(ellipse(px,py,130,126,5,12))c=[149,135,105];
  if(ellipse(px,py,128,145,22,2.1))c=[91,73,61];
  if(py>160&&py<181&&Math.abs(px-128)<(181-py)*1.25)c=[223,212,185];
  // Brass key motif remains painted and non-interactive.
  if((ellipse(x,y,186,208,10,10)&&!ellipse(x,y,186,208,5,5))||x>=184&&x<=188&&y>=213&&y<=236||x>=184&&x<=197&&y>=230&&y<=234)c=[188,150,77];
  // RawTexture v=0 is the bottom edge; write rows bottom-up.
  const i=((H-1-y)*W+f*S+x)*4;out[i]=c[0];out[i+1]=c[1];out[i+2]=c[2];out[i+3]=255;
 }
 return out;
}
export function mountOdranPortrait(scene,parent,g){
 const root=new TransformNode("Q24 · Odran Bellaforte",scene);root.parent=parent;root.position.set(g.wallX,1.75,g.wallZ);root.rotation.y=-Math.PI/2;
 const tex=RawTexture.CreateRGBATexture(buildOdranPortraitAtlas(),W,H,scene,false,false,Texture.BILINEAR_SAMPLINGMODE);
 tex.name="Q24 · atlas original 1024x256";tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;
 const art=new StandardMaterial("Q24 · pintura",scene);art.diffuseTexture=tex;art.emissiveColor=new Color3(.18,.17,.14);art.specularColor=Color3.Black();art.backFaceCulling=false;
 const trim=new StandardMaterial("Q24 · moldura latão",scene);trim.diffuseColor=Color3.FromHexString("#977747");trim.specularColor=new Color3(.09,.08,.06);
 const plane=MeshBuilder.CreatePlane("Q24 · pintura", {width:1.08,height:1.55,sideOrientation:Mesh.DOUBLESIDE},scene);plane.parent=root;plane.material=art;plane.isPickable=false;
 const parts=[];for(const s of [-1,1]){
  for(const [x,y,w,h] of [[s*.60,0,.12,1.80],[0,s*.84,1.32,.12]]){const b=MeshBuilder.CreateBox("Q24 · faixa",{width:w,height:h,depth:.09},scene);b.position.set(x,y,-.015);parts.push(b);}
 }
 const frame=Mesh.MergeMeshes(parts,true,true);frame.parent=root;frame.material=trim;frame.isPickable=false;
 let frameId=-1,last=-Infinity,disposed=false;
 function select(n){if(n===frameId)return;frameId=n;const uv=plane.getVerticesData(VertexBuffer.UVKind);
  // Map precisely from Babylon's original UV layout, including back face.
  for(let i=0;i<uv.length;i+=2)uv[i]=(baseUV[i]*.998+.001+n)/4;
  plane.setVerticesData(VertexBuffer.UVKind,uv,true);
 }
 const baseUV=[...plane.getVerticesData(VertexBuffer.UVKind)];select(0);
 return {root,update(now,active,reducedMotion=false){if(disposed)return;root.setEnabled(active);if(active&&!reducedMotion&&now-last>=4){last=now;select((frameId+1)%4);}},snapshot:()=>({id:"Q24",frame:frameId,atlas:[W,H],enabled:root.isEnabled(),triangles:plane.getTotalIndices()/3+frame.getTotalIndices()/3,groups:2}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);art.dispose(false,false);trim.dispose(false,false);tex.dispose();}};
}
