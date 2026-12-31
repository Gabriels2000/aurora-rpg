// Scenic depth outside the authoritative map. One opaque vertex-colour batch,
// no pick targets, navigation anchors, shadows, dynamic lights or textures.
import {StandardMaterial,Color3} from "@babylonjs/core";
import {layer} from "./scales/kit.js";
// The actual arrival landscape continues beneath and around the complete
// exterior, independent of the panorama button. Nothing here is traversable
// or a substitute for the canonical castle and the arrival-extension GLB.
function courtGround(scene,mat,bounds){
 const a=layer(scene,null,"Aurora • embasamento e horizonte",mat);
 const {box,cyl,sculpture,finish}=a;
 const positions=[],indices=[],vertexShade=[],uvs=[];
 const X=72,Z0=-78,Z1=74,nx=16,nz=18;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=-X+i*2*X/nx,z=Z0+j*(Z1-Z0)/nz;
  const border=Math.max(0,Math.max(Math.abs(x)-41,-40-z,z-62));
  // Below the actual court GLB, castle podium and arrival extension. The
  // outer banks alone rise to make an irregular, stepped landscape.
  const wave=.5+.5*Math.sin(x*.14+z*.073)*Math.cos(z*.19-x*.09);
  const height=-1.20+Math.min(border/15,1)*(.20+1.5*wave)-.12*Math.sin(x*.27+z*.19);
  positions.push(x,height,z);uvs.push(i/nx,j/nz);
  vertexShade.push(.73+.19*wave+.07*Math.sin(x*.38+z*.21));
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i;indices.push(q,q+1,q+nx+1,q+1,q+nx+2,q+nx+1);}
 sculpture({positions,indices,uvs,vertexShade},0,0,0,1,1,1,"3e5744");
 box(0,-4.3,-2,144,4.5,152,"253e35");
 box(0,-7.3,-2,155,3.2,165,"1a3136");
 // Forest terraces are situated beyond both the walkable arrival boundary
 // and the four named tower volumes. Small clusters rather than a wall.
 let trees=0;
 for(const side of [-1,1])for(let j=0;j<11;j++){
  const z=-56+j*9.4+(j%2)*2,x=side*(45+(j*13%15)),h=3.4+(j*7%5)*.65;
  if(z>35&&j%2===0)continue;
  const y=-.9;
  cyl(x,y+h*.31,z,.34,h*.62,"54483b",5,.55);
  cyl(x,y+h*.68,z,h*.51,h*.72,j%3===0?"426a54":"294f42",6,.10);
  cyl(x,y+h*.92,z,h*.37,h*.60,j%3===0?"64906b":"3a6650",6,.04);
  trees++;
 }
 for(let j=0;j<7;j++){
  const x=-45+j*15,z=-52-(j%2)*7,h=3.9+(j%4)*.75;
  cyl(x,-.7+h*.32,z,.43,h*.64,"4f473c",5,.55);
  cyl(x,-.7+h*.74,z,h*.58,h*.88,j%2?"3f6250":"527860",6,.10);trees++;
 }
 const mesh=finish();mesh.metadata={scenicOnly:true,courtLandform:true,trees};return mesh;
}
export function mountScenicGround(scene){
 const mat=new StandardMaterial("Aurora • paisagem distante",scene);
 mat.specularColor=Color3.Black();mat.maxSimultaneousLights=3;
 let active=null,mesh=null;
 function set(id,bounds,interior=false){
   if(active===id&&mesh&&!mesh.isDisposed()){mesh.setEnabled(true);mesh.visibility=1;return;}
   const {minX,maxX,minZ,maxZ}=bounds??{};
   if(![minX,maxX,minZ,maxZ].every(Number.isFinite))return;
   if(id==="court"){const next=courtGround(scene,mat,bounds);next.freezeWorldMatrix();mesh?.dispose();mesh=next;active=id;return;}
   const x=(minX+maxX)/2,z=(minZ+maxZ)/2,w=maxX-minX,d=maxZ-minZ;
   const {cyl,box,finish}=layer(scene,null,"Aurora • embasamento e horizonte",mat);
   const bridge=id.startsWith("bridge-");
   const floor=bridge?-20:id==="sanctuary-springs"?-5.8:id==="academic-floor-6-forbidden-depth"?-4.15:id==="garden"?-1.68:interior?-1.12:-1.32;
   const base=interior?"242e39":"233e37";
   // Broad stepped strata below the walkable geometry avoid obstructing
   // playable water surfaces and preserve the silhouette of the upper floors.
   box(x,floor-2,z,w+7,4,d+7,base);
   box(x,floor-4.33,z,w+15,6,d+15,interior?"19262f":"1d3530");
   box(x,bridge?-24:-8,z,w+270,4,d+270,"152934");
   const seed=[...id].reduce((a,c)=>a+c.charCodeAt(0),0);
   const tau=Math.PI*2;
   for(let j=0;j<36;j++){
     const angle=tau*j/36,dx=Math.sin(angle),dz=Math.cos(angle);
     const size=19+(j*23+seed)%19;
     const h=12+(j*19+seed)%27;
     cyl(x+dx*(w*.64+54),h/2-7,z+dz*(d*.64+54),size+25,h,j%2?"293e4c":"324858",7,.12);
     if(interior)continue;
     const u=x+dx*(w*.64+18),v=z+dz*(d*.64+18);
     cyl(u,-4.3,v,size,4.4,j%2?"203f35":"264138",7,.65);
     for(let k=0;k<2;k++){
       const ht=5+(seed+j*5+k*13)%10;
       cyl(u+k*3,-2.7+ht/2,v-k*4,ht*.61,ht,k?"26483e":"193932",6,.04);
     }
   }
   // Keep the near (south) side clear for the default elevated camera.
   for(const side of [-1,1]){
     const tx=x+side*(w/2+15),tz=minZ-11;
     const h=interior?12:16;
     box(tx,h/2-4,z,5,h,d+21,"2c404a");
     box(tx,h-4,z,5.4,.46,d+21.2,"48585f");
     for(let j=0;j<7;j++){
       const v=minZ+j*d/6;
       box(tx-side*2.55,h-6.2,v,.19,2,1.13,j%3===0?"c28e55":"365c63");
       box(tx-side*2.58,h-5.16,v,.24,.13,1.44,"938061");
     }
     cyl(tx,h*.56-3,tz,9,h*1.17,"445460",10);
     cyl(tx,h*.56-3+h*.585,tz,9.8,.61,"243240",10);
     cyl(tx,h*.56-3+h*.585+4,tz,10,8,"1b2c41",10,.025);
   }
   const next=finish();next.freezeWorldMatrix();mesh?.dispose();mesh=next;active=id;
 }
 return {set,dispose(){mesh?.dispose();mat.dispose();active=null;}};
}
