// Original house entrance models on the existing hall walls. The thresholds
// are ordinary streamed sector connections, not invented walkable geometry.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from '@babylonjs/core';
import {houseResidences,canEnterResidence} from './house-residence.js';
const F=Object.freeze;
const placements={aurora:{x:12.65,z:-44.6,wallX:14.10,wallZ:-44.6,yaw:-Math.PI/2},brumafria:{x:-12.65,z:-44.6,wallX:-14.10,wallZ:-44.6,yaw:Math.PI/2},raizalta:{x:11.7,z:-29.95,wallX:11.7,wallZ:-31.65,yaw:0}};
export const HOUSE_PORTALS=F(houseResidences.map(h=>F({id:`house-portal-${h.id}`,kind:'house-portal',house:h.id,destination:h.sector,label:`Entrada · ${h.name}`,wing:h.wing,radius:1.45,...placements[h.id]})));
export const housePortalByHouse=id=>HOUSE_PORTALS.find(p=>p.house===id)??null;
export const housePortalById=id=>HOUSE_PORTALS.find(p=>p.id===id)??null;
export function housePortalAvailable(id,position,state,blocked){const a=housePortalById(id);if(!a||typeof blocked!=='function'||!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||Math.abs(position.y??0)>.12||blocked(position.x,position.z)||Math.hypot(position.x-a.x,position.z-a.z)>a.radius)return {ok:false,reason:'approach'};return canEnterResidence(a.house,state)?{ok:true,portal:a}:{ok:false,reason:'permission',portal:a};}
export function mountHousePortals(scene,parent){
 const root=new TransformNode('Aurora • três entradas das casas',scene);root.parent=parent;const mat=new StandardMaterial('Aurora • portas artesanais compartilhadas',scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.10,.10,.10);mat.emissiveColor=new Color3(.045,.045,.045);
 const doors=new Map();let disposed=false;
 function tint(mesh,hex){const c=Color3.FromHexString(hex),colors=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<colors.length;i+=4){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b;colors[i+3]=1}mesh.setVerticesData(VertexBuffer.ColorKind,colors);if(mesh.isVerticesDataPresent(VertexBuffer.UVKind))mesh.removeVerticesData(VertexBuffer.UVKind);return mesh;}
 function box(arr,hex,x,y,z,w,h,d,rz=0){const m=MeshBuilder.CreateBox('house trim',{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=rz;arr.push(tint(m,hex));}
 function gem(arr,hex,x,y,z,w,h,d,rz=Math.PI/4){box(arr,hex,x,y,z,w,h,d,rz);}
 function batch(parts,node,name){const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.parent=node;m.material=mat;m.isPickable=false;m.checkCollisions=false;return m;}
 for(const a of HOUSE_PORTALS){const h=houseResidences.find(h=>h.id===a.house),node=new TransformNode(a.label,scene);node.parent=root;node.position.set(a.wallX,0,a.wallZ);node.rotation.y=a.yaw;const stat=[],leaves=[];
  const stone=h.stone,metal=h.accent,wood=h.wood;
  // Ground-level approach mosaic remains visible in the classic camera, even
  // when an upper gallery partially hides a door facade. Purely visual: no
  // changes to the walkable surface or blocker geometry.
  box(stat,wood,0,.013,1.35,2.05,.026,1.56);
  box(stat,h.rug,0,.027,1.35,1.90,.018,1.41);
  for(const side of [-1,1]){
   box(stat,metal,side*.87,.040,1.35,.044,.016,1.31);
   box(stat,metal,0,.040,1.35+side*.63,1.78,.016,.044);
  }
  const tile=(x,z,w,d,angle=0,c=metal)=>{const m=MeshBuilder.CreateBox('house mosaic crest',{width:w,height:.018,depth:d},scene);m.position.set(x,.048,z);m.rotation.y=angle;stat.push(tint(m,c));};
  if(h.theme==='sol'){tile(0,1.35,.42,.42,Math.PI/4);for(let i=0;i<8;i++){const t=i*Math.PI/4;tile(Math.cos(t)*.41,1.35+Math.sin(t)*.41,.15,.064,-t);}}
  else if(h.theme==='cristal'){tile(0,1.35,.52,.52,Math.PI/4);tile(0,1.35,.29,.29,Math.PI/4,h.rug);for(const side of [-1,1]){tile(side*.48,1.35,.15,.15,Math.PI/4);}}
  else{tile(0,1.35,.08,.73);for(const side of [-1,1]){tile(side*.23,1.20,.29,.18,-side*.65);tile(side*.19,1.48,.25,.16,side*.55);}tile(0,1.05,.19,.23);}
  box(stat,'#172632',0,1.48,.06,2.42,2.96,.12);box(stat,wood,0,.11,.14,2.70,.19,.28);box(stat,stone,0,3.10,.09,2.75,.24,.26);
  for(const side of [-1,1]){box(stat,stone,side*1.28,1.53,.08,.32,3.06,.30);box(stat,metal,side*1.12,1.47,.24,.08,2.84,.08);box(stat,wood,side*1.31,.16,.16,.5,.30,.44);box(stat,metal,side*1.31,2.93,.16,.52,.17,.4);}
  // Distinct original crown silhouettes: sunburst, frost crystal, leaf-and-root.
  const cy=3.42;
  if(h.theme==='sol'){
   for(let i=0;i<9;i++){const t=Math.PI*i/8;box(stat,metal,Math.cos(t)*1.0,3.05+Math.sin(t)*.68,.10,.31,.18,.20,-t);}
   gem(stat,metal,0,cy,.26,.48,.48,.13);for(let i=0;i<8;i++){const t=i*Math.PI/4;box(stat,metal,Math.cos(t)*.39,cy+Math.sin(t)*.39,.27,.18,.065,.09,t);}
  }else if(h.theme==='cristal'){
   for(const side of [-1,1])box(stat,stone,side*.62,3.41,.1,1.30,.21,.28,-side*.55);gem(stat,metal,0,cy+.08,.29,.58,.58,.16);gem(stat,'#81b5d3',0,cy+.08,.38,.30,.30,.075);
  }else{
   for(const side of [-1,1]){box(stat,wood,side*.64,3.32,.22,1.26,.16,.26,-side*.50);gem(stat,h.primary,side*.36,cy+.05,.31,.38,.21,.12,side*.68);gem(stat,metal,side*.68,cy-.22,.27,.27,.13,.10,side*.55);}
   box(stat,metal,0,cy-.11,.28,.08,.70,.11);gem(stat,h.primary,0,cy+.31,.34,.26,.45,.13,.10);
  }
  batch(stat,node,'Casa '+a.house+' • portal e brasão');
  for(const side of [-1,1]){const n=new TransformNode('Folha '+side,node.getScene());n.parent=node;n.position.x=side*.54;const parts=[];box(parts,h.primary,0,1.48,.20,1.02,2.82,.17);box(parts,wood,0,1.48,.31,.86,2.56,.08);box(parts,h.primary,0,1.30,.38,.72,1.20,.075);box(parts,h.primary,0,2.28,.38,.72,.52,.075);for(const y of [.24,1.95,2.80])box(parts,metal,0,y,.42,.86,.055,.055);gem(parts,metal,-side*.32,1.48,.44,.11,.11,.09);batch(parts,n,'Casa '+a.house+' • folha móvel '+side);leaves.push({node:n,side});}
  doors.set(a.house,{node,leaves,progress:0,opening:false});
 }
 function open(house){const d=doors.get(house);if(!d||disposed)return false;d.opening=true;return true;}
 function update(dt){for(const d of doors.values()){if(!d.opening||d.progress>=1)continue;d.progress=Math.min(1,d.progress+Math.max(0,Math.min(.1,dt))*3.5);const smooth=d.progress*d.progress*(3-2*d.progress);for(const l of d.leaves)l.node.position.x=l.side*(.54+.70*smooth);}}
 return {root,open,update,snapshot:()=>({doors:[...doors.entries()].map(([house,d])=>({house,progress:d.progress,opening:d.opening,visible:d.node.isEnabled()})),lights:0,batches:root.getChildMeshes().length}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);mat.dispose();}};
}
