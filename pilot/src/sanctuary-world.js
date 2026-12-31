import {styleColorsFor} from "./aurora-style-cards.js";
// Original, locally batched geometry for the ancient sanctuary. No paid assets,
// external requests, lights, mirror render targets or gameplay awards.
import {Vector3,TransformNode,Mesh,Material,Constants,StandardMaterial,RawTexture,Texture,Color3} from '@babylonjs/core';
import {layer} from './scales/kit.js';
import {drawSanctuaryFounder} from './sanctuary-founder.js';
import {SANCTUARY_ID,SANCTUARY_LABEL,sanctuaryPlan,sanctuaryProps,STAIR} from './sanctuary-plan.js';
const [stoneTone,mossTone,waterTone,goldTone]=styleColorsFor(SANCTUARY_ID).map(c=>c.slice(1));
const C={rock:'33474a',stone:stoneTone,slate:'465d5a',edge:'a7b6a0',moss:mossTone,moss2:'708c60',dark:'2a3b43',gold:goldTone,wood:'654e3e',water:waterTone,foam:'9bd1bc',crystal:'8dd6b4',violet:'8877aa',blue:'77a9ca',amber:'d8b978'};
const Y=STAIR.bottomY,T=Math.PI*2,colors=['657e76','81918a','6f8278','5b7569','8b9c8c'];
function surface(scene,name,water=false){
 const n=256,bytes=new Uint8Array(n*n*4);
 const noise=(x,z)=>{const p=Math.imul(x+17,73856093)^Math.imul(z+29,19349663);return ((p^(p>>>13))>>>0)/4294967295;};
 const smooth=(v)=>v*v*(3-2*v);
 const sample=(u,v,k)=>{let x=u*k,z=v*k,i=Math.floor(x),j=Math.floor(z),f=smooth(x-i),g=smooth(z-j),a=noise(i%k,j%k),b=noise((i+1)%k,j%k),c=noise(i%k,(j+1)%k),d=noise((i+1)%k,(j+1)%k);return (a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g;};
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){let u=x/n,v=z/n;const a=sample(u,v,4),b=sample(u,v,13),c=sample(u,v,39),fine=noise(x,z);const i=(z*n+x)*4;
   if(water){
     // Tileable, long, drifting lines: irregular phase from low-frequency
     // periodic noise avoids a visible rectangular grid across the canal.
     const phase=.73*Math.sin(T*u)+.19*Math.sin(T*(3*u+v))+a*.74+b*.22;
     const ripple=Math.pow(Math.max(0,Math.sin(T*(v*3+u+phase))),8),
       refract=Math.pow(Math.max(0,Math.cos(T*(v*4-u+phase*.57))),14),
       patch=.60+.23*a+.16*b+.05*c,foam=ripple*.17+refract*.075;
     bytes[i]=Math.min(255,Math.round(132*patch+165*foam));bytes[i+1]=Math.min(255,Math.round(209*patch+225*foam));bytes[i+2]=Math.min(255,Math.round(218*patch+220*foam));
   }
   else{const fissure=Math.pow(Math.max(0,1-Math.abs(a-.5)*24),3);const m=Math.max(.54,Math.min(1,.88+(a-.5)*.24+(b-.5)*.17+(c-.5)*.15+(fine-.5)*.08-fissure*.14));bytes[i]=Math.round(255*m);bytes[i+1]=Math.round(255*m);bytes[i+2]=Math.round(250*m);}
   bytes[i+3]=255;
 }const t=RawTexture.CreateRGBATexture(bytes,n,n,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);t.name=name;t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;return t;
}
// Original cutout texture: serrated, veined, individually tinted leaf silhouettes.
// Every foliage card uses local UVs, never the stone's projected UVs.
function foliageTexture(scene){
 const n=256,b=new Uint8Array(n*n*4),leaves=[];
 for(let j=0;j<18;j++){const a=j*T/18+.13*Math.sin(j*2.1),r=.15+(j%3)*.095;leaves.push({x:.5+Math.cos(a)*r,y:.5+Math.sin(a)*r,a:a+Math.PI/2,w:.075+(j%4)*.012,h:.12+(j%3)*.019,t:j%6});}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,i=(y*n+x)*4;
  for(const l of leaves){const dx=u-l.x,dy=v-l.y,xx=(Math.cos(l.a)*dx+Math.sin(l.a)*dy)/l.w,yy=(-Math.sin(l.a)*dx+Math.cos(l.a)*dy)/l.h;
   const margin=1-Math.abs(yy)**1.4-Math.abs(xx)**1.55+.06*Math.sin(yy*44);if(margin<-.035)continue;
   const alpha=Math.max(0,Math.min(1,(margin+.035)*11)),vein=Math.max(0,1-Math.abs(xx)*16)*.80,sideVein=Math.max(0,1-Math.abs(Math.sin(yy*22+Math.abs(xx)*5))*14)*.24;
   const tint=l.t===0?[250,211,118]:l.t===1?[100,222,199]:l.t===2?[53,153,169]:l.t===3?[91,195,130]:[71,183,137],
     ridge=(1-Math.min(1,Math.abs(xx)))*.26,edge=Math.max(0,Math.min(1,margin*6)),
     fleck=.06*Math.sin(xx*38+yy*29)*Math.sin(yy*41-xx*7),
     light=Math.max(.35,.43+ridge+.17*edge+.28*vein+sideVein+fleck);
   if(alpha*255>=b[i+3]){b[i]=Math.min(255,tint[0]*light+vein*38);b[i+1]=Math.min(255,tint[1]*light+vein*25);b[i+2]=Math.min(255,tint[2]*light+vein*22);b[i+3]=alpha*255;}
  }
 }
 const tex=RawTexture.CreateRGBATexture(b,n,n,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);tex.name='Nascentes · folhas recortadas e nervuras';tex.hasAlpha=true;tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;return tex;
}

function sparkTexture(scene){
 const n=64,b=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1,r=Math.hypot(u,v),i=(y*n+x)*4;
  const halo=Math.max(0,1-r)**3.7,core=Math.exp(-r*r*38),ray=Math.exp(-Math.min(Math.abs(u),Math.abs(v))*30)*Math.max(0,1-r)**2.8*.38;
  b[i]=b[i+1]=b[i+2]=255;b[i+3]=Math.min(255,Math.round((halo*.54+core*.48+ray)*255));
 }const tex=RawTexture.CreateRGBATexture(b,n,n,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);tex.name='Nascentes · pólen com halo original';tex.hasAlpha=true;tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;return tex;
}

// Original small textile/stone inlay atlas for three sculptures. The first
// quarter is black for all architectural geometry. Three painted bands use
// distinct motifs and a quiet mineral bounce. These are decorative pigments.
function sculpturalInlayTexture(scene){
 const n=512,bytes=new Uint8Array(n*n*4),colors=[[1,.76,.39],[.52,.79,1],[.54,1,.64]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1),v=y/(n-1),i=(y*n+x)*4;bytes[i+3]=255;
  const band=Math.floor(v*4)-1;if(band<0||band>2)continue;
  const t=(v-(band+1)*.25)/.25,c=colors[band];
  let line=0;
  if(u>.10&&u<.90&&t>.07&&t<.93){
   const a=(u-.12)/.76,b=(t-.10)/.80;
   const dist=(x,p)=>Math.abs(x*p-Math.round(x*p));
   if(band===0){const diamond=Math.abs(dist(a,6)+dist(b,7)-.39);line=Math.max(0,1-diamond*22)*.55;line+=Math.max(0,1-dist(a,6)*23)*.44;}
   else if(band===1){const row=dist(b,10);line=Math.max(0,1-row*26)*(.35+.40*Math.pow(Math.sin(T*a*5),2));line+=Math.max(0,1-dist(a,5)*27)*.28;}
   else{const vine=a*5+.15*Math.sin(T*b*4);line=Math.max(0,1-Math.abs(vine-Math.round(vine))*27)*.58;line+=Math.max(0,1-Math.abs(dist(vine,1)+dist(b,11)-.42)*25)*.38;}
   const rim=Math.min(Math.abs(b-.04),Math.abs(b-.96));line+=Math.max(0,1-rim*48)*.70;
   // A second, offset chiseled strand follows the border. The pattern and
   // broad surface tone are legible from gameplay distance, not just close-up.
   const innerRim=Math.min(Math.abs(b-.10),Math.abs(b-.90));line+=Math.max(0,1-innerRim*65)*.29;
  }
  // Mineral swatches gently lift the three distinct materials; inlaid cloth
  // receives a more readable carved border and repeating motif at game scale.
  const fill=[.16,.14,.15][band],amount=Math.min(.61,fill+.36*line);bytes[i]=Math.round(255*c[0]*amount);bytes[i+1]=Math.round(255*c[1]*amount);bytes[i+2]=Math.round(255*c[2]*amount);
 }
 const tex=RawTexture.CreateRGBATexture(bytes,n,n,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);tex.name='Nascentes · inlays originais dos três monumentos';tex.coordinatesIndex=1;tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;return tex;
}

export function makeSanctuary(scene){
 const root=new TransformNode(SANCTUARY_LABEL,scene),mats=[],texture=surface(scene,'Nascentes · pedra talhada'),waterTex=surface(scene,'Nascentes · ondulação original',true),leafTex=foliageTexture(scene),pollenTex=sparkTexture(scene),inlayTex=sculpturalInlayTexture(scene);
 const mat=(name,emissive=0)=>{const m=new StandardMaterial(name,scene);m.specularColor.set(.075,.075,.06);m.maxSimultaneousLights=3;if(emissive)m.emissiveColor.set(emissive*.65,emissive,.85*emissive);mats.push(m);return m;};
 const stoneMat=mat('Nascentes · cantaria'),waterMat=mat('Nascentes · corrente',.18),glowMat=mat('Nascentes · minerais luminosos',.37),leafMat=mat('Nascentes · folhagem ancestral',.85),pollenMat=mat('Nascentes · pólen divino',1);pollenMat.diffuseTexture=pollenTex;pollenMat.emissiveColor.set(1,1,1);pollenMat.diffuseColor.set(1,1,1);pollenMat.disableLighting=true;pollenMat.useAlphaFromDiffuseTexture=true;pollenMat.transparencyMode=Material.MATERIAL_ALPHABLEND;pollenMat.alphaMode=Constants.ALPHA_ADD;pollenMat.disableDepthWrite=true;pollenMat.backFaceCulling=false;leafTex.level=.74;leafMat.diffuseTexture=leafTex;leafMat.emissiveTexture=leafTex;leafMat.useAlphaFromDiffuseTexture=true;leafMat.transparencyMode=Material.MATERIAL_ALPHATEST;leafMat.alphaCutOff=.32;leafMat.backFaceCulling=false;glowMat.backFaceCulling=false;stoneMat.diffuseTexture=texture;stoneMat.emissiveTexture=inlayTex;stoneMat.emissiveColor.set(.055,.090,.088);waterMat.diffuseTexture=waterTex;waterMat.specularColor.set(.26,.46,.46);waterMat.specularPower=32;
 const floor=layer(scene,root,'Nascentes · pavimentos e degraus',stoneMat),props=layer(scene,root,'Nascentes · artefatos e monumentos',stoneMat),west=layer(scene,root,'Nascentes · parede oeste',stoneMat),east=layer(scene,root,'Nascentes · parede leste',stoneMat),north=layer(scene,root,'Nascentes · galeria norte',stoneMat),south=layer(scene,root,'Nascentes · vestíbulo sul',stoneMat),vault=layer(scene,root,'Nascentes · abóbadas',stoneMat),water=layer(scene,root,'Nascentes · superfície da corrente',waterMat),flow=layer(scene,root,'Nascentes · reflexos móveis',waterMat),glow=layer(scene,root,'Nascentes · minerais luminosos',glowMat),pollen=layer(scene,root,'Nascentes · pólen estelar',pollenMat),foliage=layer(scene,root,'Nascentes · copa recortada',leafMat);
 const box=(L,...a)=>L.box(...a),cy=(L,...a)=>L.cyl(...a),d=(L,...a)=>L.detailBox(...a),ring=(L,...a)=>L.ring(...a);
 // Original faceted crystal: closed six-sided bi-pyramid silhouette with
 // a wider waist. Replaces heavily tessellated tiny cones and hidden caps.
 const crystalShape={positions:[0,-.5,0,0,.5,0],indices:[]};
 for(let k=0;k<6;k++){const a=k*T/6;crystalShape.positions.push(Math.cos(a)*.5,-.08,Math.sin(a)*.5);}
 for(let k=0;k<6;k++){const a=k+2,b=(k+1)%6+2;crystalShape.indices.push(0,b,a,1,a,b);}
 function gem(L,x,y,z,w,h,dep,col,yaw=0,tilt=0){L.sculpture(crystalShape,x,y,z,w,h,dep,col,yaw,tilt);}

 function slab(r,y){const w=r.maxX-r.minX,l=r.maxZ-r.minZ,x=(r.minX+r.maxX)/2,z=(r.minZ+r.maxZ)/2;box(floor,x,y-.23,z,w,.46,l,C.rock);const nx=Math.ceil(w/2.05),nz=Math.ceil(l/2.05);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const dx=w/nx,dz=l/nz,k=((i*13+j*7+Math.round(x-z))%5+5)%5;d(floor,r.minX+(i+.5)*dx,y+.005,r.minZ+(j+.5)*dz,dx-.042,.016,dz-.042,colors[k]);}}
 const lower=sanctuaryPlan.walkable.slice(2),xs=[...new Set(lower.flatMap(r=>[r.minX,r.maxX]))].sort((a,b)=>a-b),zs=[...new Set(lower.flatMap(r=>[r.minZ,r.maxZ]))].sort((a,b)=>a-b);
 slab({minX:-8,maxX:8,minZ:3,maxZ:13},0);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;if(lower.some(r=>x>r.minX&&x<r.maxX&&z>r.minZ&&z<r.maxZ))slab({minX:xs[i],maxX:xs[i+1],minZ:zs[j],maxZ:zs[j+1]},Y);}
 // Actual treads match the canonical slope endpoints. Rails stay outside the walkable width.
 for(let i=0;i<STAIR.steps;i++){const z=STAIR.topZ-(i+.5)*STAIR.run,y=-(i+.5)*STAIR.rise,h=y-Y+.42;box(floor,0,Y-.42+h/2,z,STAIR.width,h,STAIR.run,C.stone);box(floor,0,y+.025,z+.19,STAIR.width,.05,.10,C.edge);for(const s of [-1,1]){d(floor,s*(2.75+(i%3)*.08),y+.035,z,.92,.015,.33,C.moss);if(i%3===0){box(props,s*3.59,y+.47,z,.26,.93,.28,C.slate);cy(props,s*3.59,y+.97,z,.32,.13,C.gold,8);}box(props,s*3.6,y+.82,z,.17,.18,.52,C.slate);}}
 for(const r of sanctuaryPlan.waterAreas){const x=(r.minX+r.maxX)/2,z=(r.minZ+r.maxZ)/2;box(floor,x,Y-1.02,z,r.maxX-r.minX,.42,r.maxZ-r.minZ,C.rock);box(water,x,Y-.65,z,r.maxX-r.minX,.03,r.maxZ-r.minZ,C.water);for(let k=0;k<40;k++)for(let j=0;j<3;j++){const px=x+(j-1)*1.32+.12*Math.sin(k*1.7+j),pz=r.minZ+1.2+k*1.26;d(flow,px,Y-.62,pz,.37+(k%4)*.14,.009,.035,k%7===0?C.foam:'57949a',.24*Math.sin(k*1.5+j));}}
 const bridgeZ=[-19,-41,-59];
 for(const s of [-1,1])for(const x of [s*5,s*10])for(let z=-64.8;z<=-13.7;z+=1.48){if(bridgeZ.some(b=>Math.abs(z-b)<3.0))continue;box(props,x,Y+.4,z,.2,.8,.24,C.slate);box(props,x,Y+.79,z,.3,.16,1.44,C.edge);}
 for(const s of [-1,1])for(const z of bridgeZ){for(const e of [-1,1]){box(props,s*7.5,Y+.45,z+e*2.28,5.8,.86,.29,C.stone);box(props,s*7.5,Y+.92,z+e*2.28,6,.14,.39,C.edge);for(let i=0;i<4;i++)box(props,s*(5.2+i*1.54),Y+.36,z+e*2.28,.25,.72,.38,C.slate);}for(let i=0;i<6;i++)d(floor,s*(4.95+i*.98),Y+.039,z,.052,.012,4.05,C.gold);
   for(const edge of [-1,1])for(let j=0;j<5;j++){const px=s*(5.48+j*.99),pz=z+edge*2.12;d(props,px,Y+.49,pz,.32,.32,.032,C.gold,edge<0?Math.PI:0,Math.PI/4,true);d(glow,px,Y+.49,pz+edge*.012,.12,.12,.018,C.crystal,edge<0?Math.PI:0,Math.PI/4,true);}
 }
 function pillar(L,x,z,y=Y,h=13.8){box(L,x,y+h/2,z,.83,h,.86,C.stone);for(const [a,w,hh,k] of [[.22,1.25,.44,C.rock],[.57,1.04,.25,C.edge],[h-.55,1.10,.32,C.edge],[h-.15,1.35,.30,C.rock]])box(L,x,y+a,z,w,hh,w,k);}
 for(const [s,L] of [[-1,west],[1,east]]){box(L,s*24.45,Y+6.85,-40,.70,13.7,67.1,C.rock);for(let j=0;j<6;j++){const z=-68+j*10.8;pillar(L,s*24,z);for(let k=0;k<5;k++)box(L,s*24.04,Y+.85+k*1.37,z+4.85,.13,.09,9.2,C.slate);box(L,s*24.02,Y+4.3,z+4.85,.11,4.2,4.9,C.dark);box(L,s*23.94,Y+4.3,z+4.85,.08,3.55,4.35,C.slate);for(let k=0;k<7;k++)box(L,s*23.86,Y+3.2+(k%3)*.72,z+3.1+k*.55,.11,.31,.075,k%2?C.gold:C.moss);}box(L,s*8.2,3.1,8,.65,6.2,10.1,C.rock);pillar(L,s*7.75,4.5,0,6.3);}
 box(north,0,Y+6.85,-73.7,49.3,13.7,.8,C.rock);for(const x of [-21,-9,9,21])pillar(north,x,-73.05);
 for(const [i,x] of [-14,0,14].entries()){
   const pigment=['665540','3e6073','496653'][i],tone=[C.amber,C.blue,C.moss2][i];
   d(north,x,Y+6.4,-73.24,8.9,11.3,.035,pigment,0,0,true);
   for(const sx of [-1,1]){d(north,x+sx*4.44,Y+6.4,-73.18,.21,11.3,.035,C.gold,0,0,true);d(north,x+sx*3.9,Y+6.4,-73.16,.07,10.3,.030,tone,0,0,true);}
   d(north,x,Y+12.05,-73.18,9.0,.20,.035,C.gold,0,0,true);d(north,x,Y+.8,-73.18,9.0,.20,.035,C.gold,0,0,true);
   // Each founder has a monumental, inset stellar halo carved into the
   // original wall panel. Flat rings are visible without torus geometry.
   for(let r=0;r<2;r++){
    const positions=[],indices=[],n=18,R=r?2.52:2.14,thickness=r?.028:.075;
    for(let j=0;j<2;j++)for(let k=0;k<n;k++){const a=k*T/n,rr=R-(j?0:thickness);positions.push(Math.cos(a)*rr/5,Math.sin(a)*rr/5,0);}
    for(let k=0;k<n;k++){const q=(k+1)%n;indices.push(k,q,k+n,q,q+n,k+n);}
    glow.sculpture({positions,indices},x,Y+8.15,-73.105,5,5,1,r?C.gold:tone);
   }
   for(let k=0;k<8;k++){const a=k*T/8;d(north,x+Math.cos(a)*1.18,Y+10.5+Math.sin(a)*1.18,-73.13,.82,.09,.035,tone,0,a,true);}
   for(const sx of [-1,1])for(let k=0;k<5;k++)d(north,x+sx*3.1,Y+2.4+k*1.45,-73.11,.16,.45,.035,k%2?tone:C.gold,0,sx*.52,true);
 }
 for(const s of [-1,1])box(south,s*4.78,3.2,13.15,6.45,6.4,.68,C.rock);box(south,0,4.75,13.15,3,3.3,.68,C.rock);
 // Retaining wall with a genuine central staircase aperture.
 for(const side of [-1,1])box(south,side*13.7,Y+6.85,-6.30,20,13.7,.6,C.rock);
 box(south,0,Y+9.4,-6.30,7.4,8.6,.60,C.rock);
 // Structural ribs and dark coffer panels form an actual indoor roof.
 for(const z of [-65,-54,-43,-32,-21,-10]){const n=20,r=23.6;for(let j=0;j<n;j++){const a=(j+.5)*Math.PI/n,x=Math.cos(a)*r,y=Y+8.6+Math.sin(a)*7.8,next=(j+1)*Math.PI/n,prev=j*Math.PI/n,dx=(Math.cos(next)-Math.cos(prev))*r,dy=(Math.sin(next)-Math.sin(prev))*7.8;box(vault,x,y,z,Math.hypot(dx,dy)+.11,.55,.63,C.stone,0,Math.atan2(dy,dx));}for(const s of [-1,1])pillar(s<0?west:east,s*23.6,z,Y,8.7);}
 for(let j=0;j<16;j++){const a=(j+.5)*Math.PI/16,r=23.6,n=(j+1)*Math.PI/16,p=j*Math.PI/16,dx=(Math.cos(n)-Math.cos(p))*r,dy=(Math.sin(n)-Math.sin(p))*7.8;box(vault,Math.cos(a)*r,Y+8.6+Math.sin(a)*7.8,-40,Math.hypot(dx,dy)+.16,.28,67,'32484b',0,Math.atan2(dy,dx));}
 for(let z=-65;z<=-10;z+=11){box(vault,0,Y+16.2,z,4.8,.29,.52,C.dark);cy(vault,0,Y+15.18,z,.105,1.9,C.gold,8);cy(vault,0,Y+14.11,z,.86,.34,C.crystal,10,.65);ring(vault,0,Y+14.11,z,1.5,.06,C.foam,14);}
 // Three anonymous founders, house heraldry original. Monuments 8m tall.
 function statue(p,i){drawSanctuaryFounder({props,glow,floor,x:p.x,y:Y,z:p.z,index:i});}
 // A living, original monumental tree: broad twisting branches, illuminated
 // leaf clusters, roots and a distinct pollen transform. No new light.
 function timber(L,a,b,w,tone){L.branch(a,b,w,tone,.48,5);}
 const treeDetail={secondaryBranches:0,twigs:0,leafCards:0,solidLeaves:0,canopySparks:0};
 function lightTree(x,z){
   const leafCard=(...a)=>{foliage.card(...a);treeDetail.leafCards++;};
   const bark='708d82',inner='a6ae94',leaf='78cba4';
   // Twisting, fluted trunk, not stacked cylinders. Shared sculpted geometry
   // and inlaid ribbons use the existing material batches.
   const rows=16, sides=18, verts=[], indices=[];
   const trunkPoint=(t,a,offset=0)=>{const r=(1.15*Math.pow(1-t,.83)+.22)*(1+.20*Math.sin(a*5+t*8)+.11*Math.cos(a*9-t*7))+offset;return [x+.30*Math.sin(t*5)+r*Math.cos(a+t*.52),Y+.06+t*9.45,z+.24*Math.sin(t*6)+r*Math.sin(a+t*.52)];};
   for(let j=0;j<rows;j++)for(let k=0;k<sides;k++)verts.push(...trunkPoint(j/(rows-1),k*T/sides));
   for(let j=0;j<rows-1;j++)for(let k=0;k<sides;k++){const a=j*sides+k,b=j*sides+(k+1)%sides;indices.push(a,b,a+sides,b,b+sides,a+sides);}
   const localTrunk=ps=>ps.map((v,i)=>(v-[x,Y+4.75,z][i%3])/[4,10,4][i%3]);
   props.sculpture({positions:localTrunk(verts),indices},x,Y+4.75,z,4,10,4,bark);
   // Crystalline veins follow the actual trunk surface and its twisting
   // ridges, branching up the trunk instead of hovering as ordinary lamps.
   for(let k=0;k<7;k++){
    const ps=[],ix=[],n=13,phase=k*T/7;
    for(let j=0;j<n;j++){const t=.025+.88*j/(n-1),a=phase+.12*Math.sin(j*.67+k);const w=.052+.018*Math.sin(j*Math.PI/(n-1));ps.push(...trunkPoint(t,a-w,.048),...trunkPoint(t,a+w,.048));}
    for(let j=0;j<n-1;j++)ix.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);
    glow.sculpture({positions:localTrunk(ps),indices:ix},x,Y+4.75,z,4,10,4,k%3===0?'fff1b8':k%3===1?'9ffff0':'b0f2d7');
   }
   // Heart crystal in a natural hollow, framed by living bark.
   const heart=[x+.02,Y+3.9,z+1.09];
   cy(glow,...heart,.65,1.13,'d8fff3',6,.08);
   for(let i=0;i<3;i++){const a=i*T/3;glow.leaf(heart[0]+.27*Math.cos(a),heart[1]+.04,heart[2]+.27*Math.sin(a),.38,.26,.68,i===0?'f5dfac':'81f5e0',a,.46);}
   pollen.card(heart[0],heart[1],heart[2]+.34,2.05,2.05,'a3fff1',0);
   // Two incomplete concentric energy arcs and crystal petals frame the core.
   for(let k=0;k<10;k++){const a=k*T/10;glow.leaf(x+.46*Math.cos(a),heart[1]+.55*Math.sin(a),heart[2]+.18,.18,.16,.34,k%2?'caffec':'ffe6a4',0,a);}
   treeDetail.vitalVeins=7;
   for(let i=0;i<10;i++){const a=i*T/10,dx=Math.cos(a),dz=Math.sin(a);timber(props,[x+dx*.72,Y+1.12,z+dz*.72],[x+dx*1.69,Y+.11,z+dz*1.69],.62,i%2?bark:inner);timber(glow,[x+dx*1.13,Y+.76,z+dz*1.13],[x+dx*1.71,Y+.14,z+dz*1.71],.09,i%2?'99fbe1':'e5d49f');}
   for(let i=0;i<9;i++){const a=i*T/9,dx=Math.cos(a),dz=Math.sin(a),h=Y+5.3+(i%3)*.88,start=[x,Y+4.45+(i%3)*.75,z],joint=[x+dx*3.25,h+3.2,z+dz*3.25],end=[x+dx*6.4,h+4.05,z+dz*6.4];timber(props,start,joint,.90,bark);timber(props,joint,end,.50,inner);glow.twig([start[0]+dx*.30,start[1]+.26,start[2]+dz*.30],[joint[0],joint[1]+.14,joint[2]],.075,i%3?'91ecd6':'f2d68e',.55,4);glow.twig([joint[0],joint[1]+.14,joint[2]],[end[0],end[1]+.075,end[2]],.048,'b3f8df',.35,4);
     // Fill the long branches as well as their tips; broad intersecting
     // alpha-cut foliage keeps the crown continuous without solid polygon slabs.
     for(let n=0;n<3;n++){const t=.26+n*.29,cx=joint[0]+(end[0]-joint[0])*t,cy=joint[1]+(end[1]-joint[1])*t+.18,cz=joint[2]+(end[2]-joint[2])*t;
      for(let k=0;k<4;k++){const q=a+k*Math.PI/2;leafCard(cx+.18*Math.cos(q),cy+.22*(k%2),cz+.18*Math.sin(q),2.45+(n%2)*.45,2.25+(k%2)*.3,'ffffff',q,.36*Math.sin(q));}
     }
     // Inner crown: fork naturally at three different heights/angles from each limb,
     // so the silhouette reads as one full canopy instead of nine bare spokes.
     for(let q=0;q<3;q++){
      const f=.18+q*.23,origin=[start[0]+(joint[0]-start[0])*f,start[1]+(joint[1]-start[1])*f,start[2]+(joint[2]-start[2])*f];
      const angle=a+(q%2?1:-1)*(.64+q*.12),reach=3.45+q*.58;
      const fork=[origin[0]+Math.cos(angle)*reach,Math.min(Y+12.85,origin[1]+2.95+q*.22),origin[2]+Math.sin(angle)*reach];
      props.twig(origin,fork,.27-q*.025,bark,.42,5);treeDetail.secondaryBranches++;
      for(let j=0;j<2;j++){
       const tAngle=angle+(j?1:-1)*.67,tip=[fork[0]+1.35*Math.cos(tAngle),Math.min(Y+13.65,fork[1]+.85+j*.24),fork[2]+1.35*Math.sin(tAngle)];
       props.twig(fork,tip,.105,inner,.20,4);treeDetail.twigs++;
       for(let k=0;k<4;k++){const v=tAngle+k*Math.PI/2;leafCard(tip[0]+.24*Math.cos(v),tip[1]+.19*(k%2),tip[2]+.24*Math.sin(v),2.50+(q%2)*.35,2.20+(j%2)*.3,'ffffff',v,.34*Math.sin(v));}
       const sparkTone=j%2?C.amber:C.crystal;
       pollen.card(tip[0],tip[1]-.64,tip[2],.29,.29,sparkTone,tAngle);treeDetail.canopySparks++;
      }
     }
     for(let j=0;j<3;j++){const ang=a+(j-1)*.52,tip=[end[0]+Math.cos(ang)*1.48,end[1]+.85+(j%2)*.45,end[2]+Math.sin(ang)*1.48];timber(props,end,tip,.21,bark);
       for(let k=0;k<8;k++){const q=k*T/8,spread=.65+(k%3)*.29,px=tip[0]+spread*Math.cos(q),pz=tip[2]+spread*Math.sin(q);glow.leaf(px,tip[1]+.23*Math.sin(q)+(k%2)*.22,pz,.88+(k%3)*.20,.48,.86,k%6===0?C.amber:k%3?leaf:C.crystal,q,.45*Math.sin(q));treeDetail.solidLeaves++;}
       for(let k=0;k<6;k++){const q=k*T/6;leafCard(tip[0]+.42*Math.cos(q),tip[1]+.23*Math.sin(q)+.18*(k%3),tip[2]+.42*Math.sin(q),2.8+(k%2)*.35,2.5+(k%3)*.20,'ffffff',q+a,.48*Math.sin(q));}
       for(let k=0;k<2;k++){const a2=ang+k*.6,px=tip[0]+.42*Math.cos(a2),pz=tip[2]+.42*Math.sin(a2);glow.leaf(px,tip[1]-.30,pz,.32,.22,.57,k?'bda8fb':'ffe39b',a2,.52);pollen.card(px,tip[1]-.52,pz,.38,.38,k?'cbbbff':'ffe39b',a2);}
       // Hanging six-petalled star flowers with a luminous seed below the
       // crown. Faceted petals are genuine geometry, distinct from leaf cards.
       const fy=tip[1]-.90,fx=tip[0]+.22*Math.cos(ang),fz=tip[2]+.22*Math.sin(ang);
       glow.twig([fx,fy+.20,fz],[fx,fy+.66,fz],.055,'a1f8e6',.6,4);
       for(let petal=0;petal<6;petal++){const q=petal*T/6;glow.leaf(fx+.21*Math.cos(q),fy,fz+.21*Math.sin(q),.22,.32,.53,(j+i)%3===0?'f9d894':'b8ffdf',q,.55*Math.cos(q));}
       pollen.card(fx,fy-.27,fz,.74,.74,(i+j)%3===0?'ffeab5':'c1fff2',ang);
       treeDetail.starFlowers=(treeDetail.starFlowers??0)+1;

     }
   }
   // A crown of upright leaders closes the centre high above Gabriel.
   for(let i=0;i<6;i++){
     const a=i*T/6+.31,origin=[x+.16,Y+8.3,z],fork=[x+2.3*Math.cos(a),Y+12.1+(i%2)*.27,z+2.3*Math.sin(a)];
     props.twig(origin,fork,.22,bark,.30,5);treeDetail.secondaryBranches++;
     for(let j=0;j<2;j++){const b=a+(j?1:-1)*.55,tip=[fork[0]+1.15*Math.cos(b),Math.min(Y+13.8,fork[1]+.90),fork[2]+1.15*Math.sin(b)];props.twig(fork,tip,.11,inner,.20,4);treeDetail.twigs++;
       for(let k=0;k<3;k++){const q=b+k*T/3;leafCard(tip[0]+.18*Math.cos(q),tip[1]+.17*(k%2),tip[2]+.18*Math.sin(q),2.7,2.35,'ffffff',q,.4*Math.sin(q));}
     }
   }
   
 for(let i=0;i<12;i++){const a=i*T/12,px=x+Math.cos(a)*2.6,pz=z+Math.sin(a)*2.6;for(let j=0;j<3;j++){const xx=px+.25*Math.sin(i+j),yy=Y+2.1+j*.72,zz=pz+.10*j,tone=j%2?C.amber:C.crystal;pollen.card(xx,yy,zz,.24,.24,tone,0);pollen.card(xx,yy,zz,.24,.24,tone,Math.PI/2);}}
   // A radiant ground seal follows the real central aisle, with all pieces
   // inlaid into the floor and no obstruction to either passage around the roots.
   floor.flatRing(x,Y+.036,z,5.12,.09,C.gold,40);floor.flatRing(x,Y+.037,z,7.66,.075,C.gold,40);
   glow.flatRing(x,Y+.045,z,6.36,.045,C.crystal,36);
   for(let i=0;i<16;i++){const a=i*T/16,cx=x+3.48*Math.cos(a),cz=z+3.48*Math.sin(a);d(floor,cx,Y+.045,cz,.48,.015,.22,C.gold,-a);d(glow,cx,Y+.065,cz,.15,.012,.11,i%2?C.crystal:C.amber,-a);d(floor,x+2.25*Math.cos(a),Y+.044,z+2.25*Math.sin(a),.35,.014,.07,C.gold,-a);}
   floor.flatRing(x,Y+.035,z,3.82,.055,C.gold,24);for(let i=0;i<12;i++){const a=i*T/12;d(floor,x+1.88*Math.cos(a),Y+.046,z+1.88*Math.sin(a),.20,.014,.08,C.amber,-a);}
 }
 let fi=0;for(const p of sanctuaryProps){const {x,z,w,d:dep,type}=p;if(type==='ancient-tree')lightTree(x,z);else if(type==='founder')statue(p,fi++);else if(type==='pier')pillar(props,x,z);else if(type==='plaque'){box(props,x,.55,z,w,1.1,dep,C.slate);box(props,x,1.2,z,w,.2,dep,C.edge);box(props,x,1.38,z,.8,.27,.12,C.gold);}else if(type==='artifact'){box(props,x,Y+.43,z,w,.86,dep,C.stone);cy(props,x,Y+.99,z,1.55,.25,C.gold,12);gem(glow,x,Y+1.75,z,.88,1.20,.88,C.violet,.2);cy(props,x,Y+2.45,z,.23,.17,C.gold,8);for(let j=0;j<3;j++)ring(props,x,Y+1.4+j*.31,z,1.35-j*.30,.07,C.gold,12,0,j*.4);
 for(let j=0;j<12;j++){const a=j*T/12,px=x+.69*Math.cos(a),pz=z+.69*Math.sin(a);if(j%3===0){box(props,px,Y+1.16,pz,.20,.15,.29,C.wood,a);d(props,px,Y+1.25,pz,.16,.022,.24,C.gold,a);}else if(j%3===1){cy(props,px,Y+1.19,pz,.15,.28,C.gold,6,.65);gem(glow,px,Y+1.36,pz,.12,.09,.12,C.crystal,a);}else{gem(glow,px,Y+1.23,pz,.16,.32,.16,C.amber,a);}}}else if(type==='reliquary'){
   box(props,x,Y+.28,z,w,.56,dep,C.rock);box(props,x,Y+.78,z,w-.22,.44,dep-.20,C.slate);box(props,x,Y+1.04,z,w-.08,.13,dep-.08,C.gold);
   for(const sx of [-1,1])for(const sz of [-1,1]){const px=x+sx*.82,pz=z+sz*.83;cy(props,px,Y+1.83,pz,.18,1.48,C.gold,8);gem(glow,px,Y+2.65,pz,.25,.34,.25,C.crystal,sx*.4);}
   box(props,x,Y+2.68,z,2.04,.18,2.06,C.slate);cy(props,x,Y+2.85,z,1.78,.24,C.gold,12);cy(props,x,Y+3.02,z,1.42,.25,C.edge,12,.25);
   gem(glow,x,Y+1.75,z,.78,1.24,.78,'b998e4',.4);ring(glow,x,Y+1.65,z,1.26,.055,C.foam,18);ring(props,x,Y+2.05,z,1.1,.06,C.gold,16,Math.PI/2);
   for(let j=0;j<5;j++)box(props,x-.75+j*.37,Y+.77,z+1.02,.12,.22,.04,C.gold);
 }else if(type==='obelisk'){
   box(props,x,Y+.24,z,w,.48,dep,C.rock);box(props,x,Y+.57,z,w-.15,.19,dep-.15,C.gold);
   cy(props,x,Y+1.91,z,1.12,2.51,C.slate,4,.72);cy(props,x,Y+3.4,z,.82,.48,C.stone,4,0);
   box(glow,x,Y+2.05,z+.37,.24,1.28,.045,C.crystal);for(let j=0;j<4;j++)box(props,x,Y+1.52+j*.40,z+.405,.38,.055,.05,C.gold,0,(j%2?1:-1)*.55);
   floor.flatRing(x,Y+.035,z,1.55,.04,C.gold,16);
 }else if(type==='instrument'){
   box(props,x,Y+.32,z,w,.64,dep,C.rock);cy(props,x,Y+.95,z,1.9,.65,C.stone,12,.9);cy(props,x,Y+1.32,z,1.74,.18,C.gold,16);
   for(let j=0;j<3;j++)ring(props,x,Y+2.42,z,2.08-j*.48,.075,C.gold,20,j*Math.PI/3,Math.PI/5);
   gem(glow,x,Y+2.42,z,.70,.92,.70,'b2ffe5',.4);for(let j=0;j<8;j++){const a=j*T/8;gem(glow,x+.87*Math.cos(a),Y+1.46,z+.87*Math.sin(a),.14,.19,.14,C.amber,a);}
 }else{box(props,x,Y+.32,z,w,.64,dep,C.rock);d(props,x,Y+.66,z,w-.24,.04,dep-.24,C.moss);for(let j=0;j<18;j++){const a=j*T/7,px=x+Math.cos(a)*(1.15+(j%3)*.25),pz=z+Math.sin(a)*(1.5+(j%4)*.21),h=.6+(j%5)*.18;props.twig([px,Y+.68,pz],[px,Y+.68+h,pz],.09,C.moss2,.65,6);props.leaf(px+.24*Math.cos(a),Y+.7+h,pz+.24*Math.sin(a),.34,.38,.64,j%2?'75ab79':'4c957e',a,.63);gem(glow,px,Y+.78+h,pz,.22,.26,.22,j%3?C.crystal:C.blue,a);}
 // Sculpted arching branches, with hanging crystal blossoms and living pollen. The
 // entire foliage stays within the already registered garden's footprint.
 for(let j=0;j<6;j++){
   const a=j*T/6,px=x+Math.cos(a)*.95,pz=z+Math.sin(a)*1.15,top=[px+.32*Math.cos(a),Y+1.98,pz+.32*Math.sin(a)];
   props.twig([px,Y+.68,pz],top,.14,'537c66',.3,5);
   for(let k=0;k<3;k++){const q=a+k*T/3;props.leaf(top[0]+.22*Math.cos(q),top[1]-.18,top[2]+.22*Math.sin(q),.34,.28,.66,k%2?'78b78a':'4f897a',q,.45);}
   gem(glow,top[0],top[1]+.08,top[2],.35,.46,.35,j%2?'eedea2':'a5f6df',a);
   pollen.card(top[0],top[1]+.18,top[2],.56,.56,j%2?'ffe8ac':'a8ffec',a);
 }
 // 24 lower, differently shaped specimens per garden instead of repeating
 // tall stems: luminescent mushrooms, star flowers and curled crystal leaves.
 for(let j=0;j<24;j++){const a=j*T/24,px=x+Math.cos(a)*(1.65+(j%2)*.24),pz=z+Math.sin(a)*(1.94+(j%3)*.16),h=.25+(j%3)*.11;
   props.twig([px,Y+.67,pz],[px,Y+.67+h,pz],.07,C.moss2,.6,5);
   if(j%3===0){cy(glow,px,Y+.72+h,pz,.27,.15,C.violet,7,.45);cy(props,px,Y+.63+h,pz,.23,.08,C.moss,6,.9);}
   else if(j%3===1){for(let k=0;k<5;k++){const q=k*T/5;glow.leaf(px+.11*Math.cos(q),Y+.73+h,pz+.11*Math.sin(q),.17,.045,.32,C.amber,q,.28);}gem(glow,px,Y+.75+h,pz,.10,.10,.10,C.crystal);}
   else{for(let k=0;k<3;k++){const q=a+k*T/3;glow.leaf(px+.10*Math.cos(q),Y+.72+h,pz+.10*Math.sin(q),.23,.13,.40,C.blue,q,.65);}}
 }
 }}
 // The springs have a distinct magical identity: illuminated stone mosaics,
 // crystal clusters along the water and repeating hanging arcane medallions.
 for(const side of [-1,1])for(let z=-64;z<-13;z+=5.1){
   const x=side*9.63;
   if(bridgeZ.some(b=>Math.abs(z-b)<3))continue;
   for(let j=0;j<3;j++){const cx=x+(j-1)*.24,cz=z+(j-1)*.40,h=.37+.14*(j%3);gem(glow,cx,Y-.58+h/2,cz,.21,h,.21,j===1?C.crystal:C.blue,j*.3,j*.10);}
   for(let k=0;k<4;k++){const a=k*T/4;d(glow,x+.28*Math.cos(a),Y-.59,z+.28*Math.sin(a),.11,.018,.10,C.foam);}
 }
 for(let i=0;i<6;i++){const z=-65+i*10.8;for(const side of [-1,1]){
   const x=side*23.72,L=side<0?west:east;
   ring(glow,x,Y+4.80,z,1.45,.055,C.amber,14,0,Math.PI/2);
   for(let k=0;k<6;k++){const a=k*T/6;gem(glow,x-side*.12,Y+4.8+Math.sin(a)*.50,z+Math.cos(a)*.50,.082,.17,.09,k%2?C.crystal:C.amber);}
   // Original vaulted relief on the wall, not generic rectangular panels.
   // The arch stones run from each pilaster into the curved lintel.
   for(const edge of [-1,1]){
    box(L,x-side*.10,Y+2.45,z+edge*2.45,.25,3.9,.32,C.stone);
    d(L,x-side*.25,Y+2.45,z+edge*2.45,.095,3.8,.021,C.gold,side*Math.PI/2,0,true);
   }
   for(let j=0;j<10;j++){
    const a=(j+.5)*Math.PI/10,px=x-side*.12,zz=z+Math.cos(a)*2.45,yy=Y+4.45+Math.sin(a)*2.20;
    box(L,px,yy,zz,.29,.35,.78,j%2?C.edge:C.stone,side*Math.PI/2,a-Math.PI/2);
   }
   // A pair of dangling living vines in the carved niches, with foliage
   // attached to the wall instead of colliding with the walkway.
   for(const edge of [-1,1]){
    const vx=x-side*.34,vz=z+edge*2.1;
    for(let k=0;k<4;k++){const y=Y+4.95-k*.55,off=edge*.12*Math.sin(k*1.7);L.twig([vx,y+.33,vz+off],[vx,y-.26,vz+off+edge*.12],.075,C.moss,.7,4);L.leaf(vx-side*.06,y,vz+off+edge*.17,.24,.22,.43,k%2?'90c199':'578c6a',side*Math.PI/2,k%2?.70:-.60);}
   }
 }}
 for(const x of [-14,0,14]){for(let k=0;k<12;k++){const a=k*T/12;d(floor,x+Math.cos(a)*3.22,Y+.04,-70.35+Math.sin(a)*3.22,.15,.02,.48,C.gold,a);}}
 // Ornamental water-course inlay on either side of the spine, and weathered moss.
 for(const side of [-1,1])for(let z=-64;z<-14;z+=2.12){const x=side*4.46;d(floor,x,Y+.029,z,.11,.015,1.97,C.gold);d(floor,x-side*.28,Y+.027,z,.17,.012,1.90,C.moss2);for(let k=0;k<3;k++)d(floor,x-side*.68,Y+.026,z+(k-1)*.42,.24,.012,.15,k===1?C.edge:C.moss,Math.PI/4);}
 for(const x of [-14,0,14])for(let k=0;k<16;k++){const a=k*T/16;d(floor,x+3.5*Math.cos(a),Y+.045,-70.35+3.5*Math.sin(a),.35,.015,.20,C.gold,a);d(floor,x+3.65*Math.cos(a),Y+.045,-70.35+3.65*Math.sin(a),.22,.015,.11,C.moss2,a);}
 // A ring of original geometric inlaid symbols around the forecourt, without an invented spell.
 for(const s of [-1,1])for(let i=0;i<9;i++){const z=-16-i*5.7;floor.flatRing(s*2.6,Y+.028,z,1.2,.04,i%2?C.gold:C.moss2,12);d(floor,s*2.6,Y+.042,z,.72,.013,.09,C.gold,Math.PI/4);d(floor,s*2.6,Y+.042,z,.72,.013,.09,C.gold,-Math.PI/4);}
 const layers=[floor,props,west,east,north,south,vault,water,flow,glow,pollen,foliage],all=layers.map(L=>L.finish());all[0]=Mesh.MergeMeshes([all[0],all[1]],true,true);all[0].parent=root;all[0].name='Nascentes · pavimentos e monumentos';all[0].isPickable=false;all[1]=null;all[7]=Mesh.MergeMeshes([all[7],all[8]],true,true);all[7].parent=root;all[7].name='Nascentes · água e linhas de corrente';all[7].isPickable=false;all[8]=null;const meshes=all.filter(Boolean),occluders=[{id:'west',m:all[2]},{id:'east',m:all[3]},{id:'north',m:all[4]},{id:'south',m:all[5]},{id:'vault',m:all[6]}].filter(o=>o.m);
 const crown=all[11];if(crown){crown.setPivotPoint(new Vector3(0,Y+5.8,-31.6));const b=crown.getBoundingInfo().boundingBox;treeDetail.canopyWidth=+(b.maximum.x-b.minimum.x).toFixed(2);treeDetail.canopyDepth=+(b.maximum.z-b.minimum.z).toFixed(2);treeDetail.treeHeight=+(b.maximum.y-Y).toFixed(2);}
 const stats={triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),batches:meshes.length,lightsAdded:0,treeDetail};let disposed=false;
 return {id:SANCTUARY_ID,root,stats,occluders,updateView(player,camera,now=performance.now()){if(disposed)return;const classic=camera.y-player.y>8;for(const o of occluders)o.m.isVisible=!classic||(o.id==='west'?camera.x>=player.x:o.id==='east'?camera.x<=player.x:o.id==='north'?camera.z>=player.z:o.id==='south'?camera.z<=player.z:false);if(all[8])all[8].position.z=(now*.00042)%1.26-.63;if(crown){crown.rotation.z=.007*Math.sin(now*.00085);crown.rotation.x=.006*Math.cos(now*.00073);}if(all[10]){all[10].position.y=.18*Math.sin(now*.0011);all[10].position.x=.18*Math.sin(now*.0008);pollenMat.alpha=.84+.15*Math.sin(now*.0013);}waterTex.vOffset=(now*.000070)%1;leafMat.emissiveColor.set(.20+.045*Math.sin(now*.0007),.29,.19);const pulse=.62+.09*Math.sin(now*.0012);glowMat.emissiveColor.set(pulse*.65,pulse,pulse*.85);},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of mats)m.dispose(false,false);texture.dispose();waterTex.dispose();leafTex.dispose();pollenTex.dispose();inlayTex.dispose();}};
}
