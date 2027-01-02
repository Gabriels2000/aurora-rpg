// Scenic depth outside the authoritative map. One opaque vertex-colour batch,
// no pick targets, navigation anchors, shadows, dynamic lights or textures.
import {StandardMaterial,Color3} from "@babylonjs/core";
import {layer} from "./scales/kit.js";
export function mountScenicGround(scene){
 const mat=new StandardMaterial("Aurora • paisagem distante",scene);
 mat.specularColor=Color3.Black();mat.maxSimultaneousLights=3;
 let active=null,mesh=null;
 function set(id,bounds,interior=false){
   if(active===id)return;
   const {minX,maxX,minZ,maxZ}=bounds??{};
   if(![minX,maxX,minZ,maxZ].every(Number.isFinite))return;
   const x=(minX+maxX)/2,z=(minZ+maxZ)/2,w=maxX-minX,d=maxZ-minZ;
   const {cyl,box,finish}=layer(scene,null,"Aurora • embasamento e horizonte",mat);
   const floor=id==="academic-floor-6-forbidden-depth"?-4.15:id==="garden"?-1.68:interior?-1.12:-1.32;
   const base=interior?"242e39":"233e37";
   // Broad stepped strata below the walkable geometry avoid obstructing
   // playable water surfaces and preserve the silhouette of the upper floors.
   box(x,floor-2,z,w+7,4,d+7,base);
   box(x,floor-4.33,z,w+15,6,d+15,interior?"19262f":"1d3530");
   box(x,-8,z,w+270,4,d+270,"152934");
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
