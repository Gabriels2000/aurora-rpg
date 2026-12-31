import {WILDLIFE_GATES} from "./wildlife-annex-gates.js";
import {mapGardenPatinaUV} from "./garden-floor-patina.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {createWaterMotion,mapWaterUV,waterNearby} from "./animated-water-surface.js";
import {paintSurface} from "./surface-patina.js";
import {wings,renderWing} from "./reserve-wings.js";
// Lightweight original observation grounds. The existing greenhouse batches,
// roof observer, lights and permission stay intact. Two lazy chunks only.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {RESERVE_FIXTURES,ORNAMENTAL_LAKE as L,MONUMENTAL_BRIDGE as BR,RESERVE_CHUNK_BUDGET as B} from "./garden-reserve-plan.js";
const [stoneTone,mossTone,woodTone,brassTone]=styleColorsFor("garden");
const C={moss:mossTone,mossDark:"#3e5947",stone:stoneTone,cut:"#a3aaa0",shadow:"#586761",iron:"#31444a",wood:woodTone,soil:"#403629",fern:"#5b8350",leaf:"#87a769",pine:"#345948",pineLight:"#527761",bloom:"#bd8950",petal:"#a96068",ivory:"#c6b994",water:"#345c67",waterLight:"#527784",waterDeep:"#294a59",brass:brassTone};
const chunkIds=["reserve","lake","west","east"];
function makeChunk(scene,parent,id,texture){
 const root=new TransformNode("Jardins · "+id,scene);root.parent=parent;
 const groups={opaque:[],water:[]};
 const createMaterial=(name,water=false)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.White();m.specularColor=water?new Color3(.16,.20,.22):new Color3(.055,.06,.055);m.specularPower=water?46:22;return m;};
 const opaqueMat=createMaterial("Jardins · reserva cantaria/folhagem "+id),waterMat=id==="lake"?createMaterial("Jardins · lago ornamental",true):null;
 if(texture)opaqueMat.diffuseTexture=texture;
 function tint(mesh,color,group="opaque"){const rgb=Color3.FromHexString(color),a=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<a.length;i+=4){a[i]=rgb.r;a[i+1]=rgb.g;a[i+2]=rgb.b;a[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,a);if(group==="opaque"&&texture)mesh.metadata={finish:color===C.wood?"wood":color===C.iron||color===C.brass?"metal":"mineral"};groups[group].push(mesh);return mesh;}
 function box(w,h,d,x,y,z,color,group="opaque"){const m=MeshBuilder.CreateBox("garden reserve detail",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);
 if(y-h/2<=.001){const n=m.getVerticesData(VertexBuffer.NormalKind);m.setIndices(Array.from(m.getIndices()).filter(i=>n[3*i+1]>-.99));}
 if(group==="water")mapWaterUV(m,"lake");return tint(m,color,group);}
 function cyl(h,top,bottom,x,y,z,color,n=8,group="opaque"){const m=MeshBuilder.CreateCylinder("garden reserve stone/pot",{height:h,diameterTop:top,diameterBottom:bottom,tessellation:n},scene);m.position.set(x,y,z);return tint(m,color,group);}
 function ico(x,y,z,sx,sy,sz,color,sub=1){const m=MeshBuilder.CreateIcoSphere("garden reserve leaves",{radius:1,subdivisions:sub,flat:true},scene);m.position.set(x,y,z);m.scaling.set(sx/2,sy/2,sz/2);return paintSurface(tint(m,color),"canopy",x*2+z);}
 function leaf(x,y,z,ry,lean,w,h,d,color){const m=MeshBuilder.CreatePolyhedron("garden reserve leaf",{type:1,size:.5,flat:true},scene);m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.set(lean,ry,.35*Math.sin(ry));return paintSurface(tint(m,color),"leaf",x*3+z+ry);}
 function slab(x0,x1,z0,z1){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;box(w,.55,d,x,-.28,z,C.stone);box(w-.012,.08,d-.012,x,-.04,z,C.moss);}
 // The mortar is flush on a solid walking surface. Only its upper
 // face is exposed. Keep the authored dimensions, colour and height.
 function mortar(w,h,d,x,y,z,color){
   const m=MeshBuilder.CreateGround("junta de cantaria",{width:w,height:d,subdivisions:1},scene);
   m.position.set(x,y+h/2,z);return tint(m,color);
 }
 function path(x,z,w,d){box(w,.026,d,x,.013,z,C.stone);
 const vertical=d>=w;
 // Flush contrasting kerb and moss patches; no raised lip/collision changes.
 for(const side of [-1,1]){
  if(vertical)box(.095,.008,d-.12,x+side*(w/2-.065),.031,z,C.cut);
  else box(w-.12,.008,.095,x,.031,z+side*(d/2-.065),C.cut);
  if(vertical&&d>3)for(let n=1.6;n<d-1;n+=3.8)box(.12,.007,.30,x+side*(w/2-.07),.037,z-d/2+n,C.mossDark);
 }const along=d>=w?d:w;for(let i=.53;i<along;i+=1.07){if(d>=w)mortar(w-.08,.008,.025,x,.030,z-d/2+i,C.shadow);else mortar(.025,.008,d-.08,x-w/2+i,.030,z,C.shadow);}}
 function stemPlant(x,z,variant,index){const h=.27+(index%3)*.16+(variant===1?.12:0);const color=variant%2?C.leaf:C.fern;cyl(h,.055,.075,x,.33+h/2,z,C.fern,5);for(let i=0;i<4;i++){const a=i*Math.PI/2+index*.58;leaf(x+Math.sin(a)*.17,.43+h,z+Math.cos(a)*.17,a,.38,.28,.42,.105,i%2?color:C.fern);}if(variant>=2){ico(x,.55+h,z,.25,.24,.25,variant===2?C.bloom:C.petal,1);
    leaf(x+.06,.42+h,z,index*.8,.9,.27,.22,.06,C.leaf);}}
 function bench(p){const {x,z,w,d}=p,yaw=p.yaw??0,W=yaw?d:w,D=yaw?w:d;const part=(w,h,d,lx,y,lz,color)=>{const xx=x+Math.cos(yaw)*lx+Math.sin(yaw)*lz,zz=z-Math.sin(yaw)*lx+Math.cos(yaw)*lz;const m=box(w,h,d,xx,y,zz,color);m.rotation.y=yaw;};part(W,.16,D,0,.54,0,C.wood);
 part(W-.09,.008,.022,0,.625,D*.16,C.soil);part(W-.09,.008,.022,0,.625,-D*.16,C.soil);
 for(const side of [-1,1])part(.13,.10,D-.09,side*(W/2-.08),.77,0,C.wood);part(W,.39,.13,0,.90,-D/2+.06,C.wood);for(const side of [-1,1]){part(.26,.47,D-.08,side*(W/2-.25),.245,0,C.stone);part(.08,.39,.10,side*(W/2-.22),.76,-D/2+.07,C.iron);}}
 function tree(p){const {x,z,w}=p;cyl(.38,w,w,x,.19,z,C.stone,10);cyl(.10,w+.05,w+.05,x,.42,z,C.cut,10);cyl(.025,w-.19,w-.19,x,.478,z,C.soil,10);cyl(2.42,.19,.31,x,1.62,z,C.wood,7);
  if(p.variant===1){for(let j=0;j<3;j++){const m=cyl(1.3,0,2.3-j*.44,x+(j%2?.07:-.06),2.02+j*.63,z,j%2?C.pineLight:C.pine,8);m.rotation.z=(j%2?.045:-.035);}}
  else{for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ico(x+Math.cos(a)*.53,2.82+(i%2)*.45,z+Math.sin(a)*.53,1.7,1.45,1.6,i%2?C.leaf:C.fern,i%2?2:1);}ico(x,3.53,z,1.45,1.4,1.45,C.pineLight,1);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3;ico(x+Math.sin(a)*.52,3.14,z+Math.cos(a)*.52,.88,.76,.88,i===1?C.moss:C.leaf,1);}}}
 function sign(p){box(.20,1.15,.20,p.x,.575,p.z,C.wood);box(.68,.46,.14,p.x,1.22,p.z,C.wood);box(.56,.34,.02,p.x,1.22,p.z+.08,C.ivory);box(.37,.04,.025,p.x,1.29,p.z+.095,C.shadow);box(.28,.03,.025,p.x,1.18,p.z+.095,C.shadow);}
 function pier(p,tall=false){box(p.w,.22,p.d,p.x,.11,p.z,C.shadow);box(p.w-.13,tall?1.75:1.02,p.d-.12,p.x,tall?1.06:.72,p.z,C.stone);box(p.w+.09,.15,p.d+.09,p.x,tall?1.95:1.27,p.z,C.cut);const base=tall?2.025:1.345;
   cyl(.11,.32,.40,p.x,base+.055,p.z,C.brass,6);
   cyl(.38,.29,.25,p.x,base+.30,p.z,"#ffdb91",6);
   cyl(.21,.05,.46,p.x,base+.595,p.z,C.iron,6);
   for(const sign of [-1,1])box(.036,.4,.048,p.x+.135*sign,base+.30,p.z,C.brass);}
 function railLine(x,z,w,d,alongZ){box(w,.24,d,x,.12,z,C.stone);box(w+.04,.08,d+.04,x,.27,z,C.cut);const long=alongZ?d:w;for(let n=.35;n<long;n+=1.75){const xx=alongZ?x:x-w/2+n,zz=alongZ?z-d/2+n:z;box(.15,.82,.15,xx,.64,zz,C.iron);}box(alongZ?.10:w,.11,alongZ?d:.10,x,1.04,z,C.wood);}
 if(id==="reserve"){
   // New floor seams begin at the real old terrace edge, never on the old GLB.
   slab(-3.5,3.5,-29.3,-25.5);slab(-34,34,-43.4,-29.3);
   path(0,-27.4,4.15,3.8);path(0,-36.35,3.65,14.1);path(0,-36.1,25.6,1.7);
   for(const side of [-1,1]){railLine(side*3.35,-27.60,.24,3.5,true);path(side*10.0,-36.35,1.7,13.2);railLine(side*13.33,-40.7,.28,5.4,true);railLine(side*13.33,-31.15,.28,3.7,true);railLine(side*8.48,-29.43,9.62,.27,false);}
   // Evergreen skyline stays present when the detailed lateral strip unloads.
   for(const wing of wings){
     for(const item of wing.items.filter(p=>p.kind==="tree")){
       const h=wing.side<0?4.42:3.34;
       cyl(h,.15,1.32,item.x,h/2,item.z,C.pine,5);
     }
     for(const z of [-43.25,-29.45])box(20.5,.41,.24,wing.side*23.75,.205,z,C.shadow);
     box(.22,.41,14.1,wing.side*33.83,.205,-36.35,C.shadow);
   }
   // Thin flat planting labels/stone bands are scenic, not collectible.
   for(const p of RESERVE_FIXTURES.filter(p=>p.z>=-43.4)){
     if(p.kind==="bed"){
       box(p.w,.33,p.d,p.x,.165,p.z,C.stone);box(p.w-.22,.09,p.d-.22,p.x,.36,p.z,C.soil);
       for(const side of [-1,1]){box(p.w,.10,.15,p.x,.39,p.z+side*(p.d/2-.06),C.cut);box(.15,.10,p.d,p.x+side*(p.w/2-.06),.39,p.z,C.cut);}
       for(let ix=0;ix<3;ix++)for(let iz=0;iz<2;iz++)stemPlant(p.x+(ix-1)*1.21,p.z+(iz-.5)*1.31,p.variant,ix*2+iz);
       box(.20,.26,.055,p.x,.54,p.z+p.d/2-.35,C.ivory);
       for(const side of [-1,1])for(let i=0;i<3;i++)box(.17,.012,.22,p.x+side*.82,.412,p.z+(i-1)*.89,C.mossDark);
     }else if(p.kind==="tree")tree(p);else if(p.kind==="bench")bench(p);else if(p.kind==="sign")sign(p);else if(p.kind==="entry-pier")pier(p);
   }
 }
 if(id==="west"||id==="east"){
   renderWing(wings[id==="west"?0:1],{box,cyl,ico,leaf,bench,sign,C});
   // Distant lake silhouette while the camera is beside the lateral groves.
   box(27,.56,18.8,0,-1.28,-52.8,C.water);
   for(const side of [-1,1])box(5.3,.98,18.8,side*10.85,-.49,-52.8,C.moss);
   box(16.4,.98,4.6,0,-.49,-59.9,C.stone);
   box(4.6,.44,14.2,0,-.22,-50.5,C.stone);
 }
 if(id==="lake"){
   // Disjoint banks precisely match the walkable geometry; quiet water is
   // 0.94m below the level path. No physics body, reflection, or swimming.
   slab(-13.5,13.5,-44.5,-43.4);slab(-13.5,-8.2,-57.6,-44.5);slab(8.2,13.5,-57.6,-44.5);slab(-13.5,13.5,-62.2,-57.6);
   // Bank retaining masonry grounds the lake surface under the walkable rim.
   for(const side of [-1,1]){
     box(.35,.91,13.1,side*8.35,-.485,L.z,C.shadow);box(.29,.94,13.1,side*8.24,-.49,L.z,C.stone);
     railLine(side*8.24,L.z,.27,13.10,true);railLine(side*13.34,L.z,.28,13.1,true);
     for(const z of [-44.48,-57.63]){box(5.79,.94,.32,side*5.28,-.48,z,C.shadow);railLine(side*5.28,z,5.79,.27,false);}
     path(side*10.86,L.z,2.0,13.02);
   }
   path(0,-43.96,3.65,1.05);path(0,-59.99,3.65,4.54);path(0,-60.0,25.5,1.6);
   // Two stone gates stand at the actual rail threshold. Their closed
   // iron lattice shares the continuous existing perimeter collider.
   railLine(0,-62.05,26.75,.30,false);
   for(const gate of WILDLIFE_GATES){
    const x=gate.x,z=gate.wallZ;
    for(const side of [-1,1]){
     box(.46,2.55,.46,x+side*1.47,1.275,z,C.stone);
     box(.57,.15,.58,x+side*1.47,2.58,z,C.cut);
    }
    box(3.44,.28,.59,x,2.78,z,C.cut);
    for(let j=0;j<5;j++)box(.12,1.88,.12,x+(j-2)*.45,1.4,z,C.iron);
    box(2.62,.13,.20,x,2.34,z,C.iron);
    box(.28,.38,.11,x,1.76,z-.25,gate.additional?C.petal:C.leaf);
   }
   // Single slowly rippling water mesh with subdued tone gradient; decorative
   // in-water leaves never add colliders or interactable materials.
   const water=MeshBuilder.CreateGround("Lago ornamental • superfície ondulante",{width:16.4,height:13.1,subdivisions:2},scene);water.position.set(0,L.surfaceY,L.z);mapWaterUV(water,"lake");tint(water,C.water,"water");
   const pos=water.getVerticesData(VertexBuffer.PositionKind),vc=[];for(let i=0;i<pos.length;i+=3){const f=Math.min(1,Math.hypot(pos[i]/8.2,pos[i+2]/6.55)*.65),a=Color3.FromHexString(C.waterDeep),b=Color3.FromHexString(C.waterLight);vc.push(a.r+(b.r-a.r)*f,a.g+(b.g-a.g)*f,a.b+(b.b-a.b)*f,1);}water.setVerticesData(VertexBuffer.ColorKind,vc);
   for(const side of [-1,1])for(const [i,z] of [-46.2,-49.3,-52.8,-55.45].entries()){
     const x=side*(4.8+(i%2)*.95);
     const lily=cyl(.022,.56,.56,x,L.surfaceY+.015,z,C.fern,7);lily.rotation.y=i*.7;
     if(i%2===0){
       ico(x,L.surfaceY+.14,z,.18,.24,.18,"#eab355",1);
       for(let j=0;j<5;j++){
        const a=j*Math.PI*.4+side;
        leaf(x+.125*Math.sin(a),L.surfaceY+.131,z+.125*Math.cos(a),a,.95,.18,.28,.073,j%2?C.petal:"#fbe4d0");
       }
     }
     box(.65+(i%2)*.26,.006,.030,x-side*.75,L.surfaceY+.012,z+.38,C.waterLight,"water");
   }
   // Real bridge walking deck at y=0; three arched masonry spans below it.
   // Structural piers and voussoirs are visible over the recessed lake,
   // with no moving parts or overhead camera-blocking canopy.
   box(4.60,.31,BR.depth,0,-.155,BR.z,C.stone);box(4.52,.055,BR.depth-.06,0,.015,BR.z,C.cut);
   for(let z=BR.minZ+.45;z<BR.maxZ;z+=.78){mortar(4.3,.009,.028,0,.047,z,C.shadow);mortar(.025,.008,.68,Math.round(z)%2?.70:-.70,.047,z+.28,C.shadow);}
   for(const x of [-2.20,2.20]){
     box(.26,.24,BR.depth,x,-.26,BR.z,C.shadow);box(.24,.17,BR.depth,x,.10,BR.z,C.cut);
     railLine(x,BR.z,.20,BR.depth-.16,true);
     for(const z of [-55.45,-51.05,-46.65]){
       const points=[];for(let j=0;j<=8;j++){const a=j*Math.PI/8;points.push([z+Math.cos(a)*2.03,-1.43+Math.sin(a)*1.23]);}
       for(let j=0;j<points.length-1;j++){const [az,ay]=points[j],[bz,by]=points[j+1],m=box(.37,Math.hypot(bz-az,by-ay)+.07,.38,x,(ay+by)/2,(az+bz)/2,j%2?C.stone:C.shadow);m.rotation.x=Math.atan2(bz-az,by-ay);}
     }
     for(const z of [-57.6,-53.25,-48.85,-44.5]){box(.64,1.68,.61,x,-.88,z,C.stone);box(.77,.17,.76,x,-.22,z,C.shadow);
       box(.70,.12,.70,x,-.72,z,C.cut);box(.72,.11,.72,x,-1.32,z,C.shadow);}
   }
   for(const p of RESERVE_FIXTURES.filter(p=>p.z<-43.4)){if(p.kind==="bench")bench(p);else if(p.kind==="sign")sign(p);else if(p.kind==="tree")tree(p);else if(p.kind==="bridge-pier")pier(p,true);}
 }
 function merge(parts,name,m){if(!parts.length)return null;const b=Mesh.MergeMeshes(parts,true,true);if(!b)throw Error("Garden reserve merge failed");b.name=name;b.parent=root;b.material=m;b.isPickable=false;b.checkCollisions=false;b.freezeWorldMatrix();return b;}
 if(texture)for(const part of groups.opaque)mapGardenPatinaUV(part,part.metadata?.finish);
 const meshes=[merge(groups.opaque,"Jardins · "+id+" cantaria e plantas",opaqueMat),waterMat&&merge(groups.water,"Jardins · lago água",waterMat)].filter(Boolean);
 opaqueMat.freeze();const waterMotion=waterMat?createWaterMotion(scene,waterMat,"lake"):null;
 const triangles=meshes.reduce((sum,m)=>sum+m.getTotalIndices()/3,0),count=meshes.length;
 const dispose=()=>{waterMotion?.dispose();root.dispose(false,false);opaqueMat.dispose(false,false);waterMat?.dispose(false,false);};
 if(triangles>B.maxChunkTriangles||count>B.maxChunkGroups){dispose();throw Error("Garden reserve chunk budget exceeded "+id+" "+triangles+"/"+count);}
 return {root,triangles,groups:count,dispose,updateWater(position,now){waterMotion?.update(now,root.isEnabled()&&waterNearby(position,[{x:L.x,z:L.z,w:L.maxX-L.minX,d:L.maxZ-L.minZ}],15));},waterStatus:()=>waterMotion?.snapshot()??null};
}
export function createBotanicalReserveController(scene,parent,{texture=null}={}){
 const chunks=new Map(),disposed={reserve:0,lake:0,west:0,east:0};let dead=false;
 function update(position,now){if(dead||!position)return;const z=position.z,want=new Set([...(z<=-22.8||chunks.has("reserve")&&z<=-18.0?["reserve"]:[]),...(z<=-36.0||chunks.has("lake")&&z<=-31.5?["lake"]:[])]);
  if(Math.abs(position.x)>8.2&&z>=-43.4&&z< -27){
    want.delete("lake");want.add(position.x<0?"west":"east");
  }
  let changed=false;
  for(const [id,chunk] of chunks)if(!want.has(id)){chunk.dispose();chunks.delete(id);disposed[id]++;changed=true;}
  for(const id of chunkIds)if(want.has(id)&&!chunks.has(id)){chunks.set(id,makeChunk(scene,parent,id,texture));changed=true;}
  chunks.get("lake")?.updateWater(position,now);
  if(changed){const v=snapshot();if(v.triangles>B.maxTriangles||v.groups>B.maxGroups)throw Error("Garden reserve aggregate budget exceeded "+v.triangles+" triangles, "+v.groups+" groups");}
 }
 function snapshot(){const items=[...chunks].map(([id,c])=>({id,triangles:c.triangles,groups:c.groups}));return {chunks:items,triangles:items.reduce((n,c)=>n+c.triangles,0),groups:items.reduce((n,c)=>n+c.groups,0),active:items.length,disposed:{...disposed}};}
 return {update,snapshot,waterStatus:()=>chunks.get("lake")?.waterStatus()??null,dispose(){if(dead)return;for(const [id,c] of chunks){c.dispose();disposed[id]++;}chunks.clear();dead=true;}};
}
