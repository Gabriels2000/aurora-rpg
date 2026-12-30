import {MeshBuilder,Mesh,TransformNode,StandardMaterial,Color3,VertexBuffer} from '@babylonjs/core';
import {createLumifelisMotion,LUMIFELIS_MARKS} from './creature-encounter.js';
// Temporary authored functional proxy for Codex's eventual rig/GLB.
// Keep the small visual and actor anchor separate; do not export it as art approval.
export function mountLumifelisEncounter(scene,parent,blocked,stage,eligible){
 const motion=createLumifelisMotion({blocked,stage,eligible});if(!motion)return null;
 const root=new TransformNode('Lumifelis · proxy de comportamento',scene);root.parent=parent;
 const mat=new StandardMaterial('Lumifelis · material de prova',scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.08,.05,.08);
 const pieces=[];function part(kind,x,y,z,w,h,d,color,tilt=0){const m=kind==='box'?MeshBuilder.CreateBox('proxy',{size:1},scene):MeshBuilder.CreateSphere('proxy',{diameter:1,segments:6},scene);m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.x=tilt;const c=Color3.FromHexString(color),colors=[];for(let i=0;i<m.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,colors);m.computeWorldMatrix(true);pieces.push(m);}
 const c='#ac95ca';part('sphere',0,.34,0,.46,.39,.81,c);part('sphere',0,.57,.43,.35,.36,.38,c);for(const side of [-1,1]){part('sphere',side*.115,.78,.40,.13,.26,.12,'#d9b7d4',.06);part('sphere',side*.12,.62,.55,.065,.055,.055,'#345767');for(const z of [-.26,.25])part('sphere',side*.14,.105,z,.15,.20,.17,'#8f79b3');}part('sphere',0,.54,-.52,.13,.13,.52,c,-.65);const mesh=Mesh.MergeMeshes(pieces,true,true,undefined,false,true);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;
 const marker=MeshBuilder.CreateDisc('Marca segura de observação',{radius:.29,tessellation:12},scene);marker.parent=parent;marker.rotation.x=Math.PI/2;const markerMat=new StandardMaterial('Marca · jardim',scene);markerMat.diffuseColor=new Color3(.76,.63,.33);markerMat.specularColor=Color3.Black();marker.material=markerMat;marker.isPickable=false;root.setEnabled(false);marker.setEnabled(false);
 let status=motion.snapshot(),near=false,disposed=false;
 function refresh(stage,eligible){motion.refresh(stage,eligible);}
 function update(position,now){if(disposed)return;status=motion.update(position,now);near=Math.hypot(position.x-status.position.x,position.z-status.position.z)<13;root.position.set(status.position.x,0,status.position.z);root.rotation.y=status.yaw;root.setEnabled(status.available&&near);const a=LUMIFELIS_MARKS[status.stage];marker.setEnabled(!!a&&status.available&&near&&(status.stage===2||status.visible&&status.settled));if(a)marker.position.set(a.x,.045,a.z);}
 return {refresh,update,get actors(){const a=LUMIFELIS_MARKS[status.stage];return a&&status.available&&near&&(status.stage===2||status.visible&&status.settled)?[a]:[];},status:()=>({...status,proxy:true,active:root.isEnabled()}),dispose(){disposed=true;root.dispose(false,false);marker.dispose();mat.dispose();markerMat.dispose();}};
}

import {PIRILAMPO_MARKS,PIRILAMPO_GROUPS} from './creature-encounter.js';
// Original simplified live sprites as 3D emissive faceted insects. One
// shared material, one batch per group, one active; never a dynamic light.
export function mountPirilampoEncounter(scene,parent,blocked,initialStage,initialEligible,reducedMotion=false){
 if([...PIRILAMPO_MARKS,...PIRILAMPO_GROUPS].some(a=>blocked(a.x,a.z)))return null;
 const root=new TransformNode('Pirilampo-real · observação viva',scene);root.parent=parent;
 const mat=new StandardMaterial('Pirilampo-real · material emissivo compartilhado',scene);mat.diffuseColor=new Color3(.75,.70,.27);mat.emissiveColor=new Color3(.70,.60,.12);mat.specularColor=Color3.Black();
 const groups=PIRILAMPO_GROUPS.map((g,index)=>{const pieces=[];for(let i=0;i<g.count;i++){const m=MeshBuilder.CreateSphere('Pirilampo · sinal',{diameter:.22,segments:5},scene);m.position.set((i-(g.count-1)/2)*.54,.83+(i%2)*.13,(i%2)*.31);m.scaling.set(.85,1,1.2);m.computeWorldMatrix(true);pieces.push(m);}const mesh=Mesh.MergeMeshes(pieces,true,true);mesh.name='Pirilampo · grupo '+index;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.setEnabled(false);return mesh;});
 const marker=MeshBuilder.CreateDisc('Marca de observação do pirilampo',{radius:.25,tessellation:12},scene);marker.parent=root;marker.rotation.x=Math.PI/2;marker.material=mat;marker.isPickable=false;marker.setEnabled(false);
 let stage=initialStage,eligible=initialEligible,visible=false,near=false,disposed=false;
 const status=()=>({stage,available:eligible,visible,count:visible?PIRILAMPO_GROUPS[stage]?.count??0:0,proxy:true});
 function refresh(s,e){stage=s;eligible=e;visible=false;groups.forEach(m=>m.setEnabled(false));}
 function update(p,now){if(disposed)return;const a=PIRILAMPO_MARKS[stage];near=!!a&&Math.hypot(p.x-a.x,p.z-a.z)<8;const g=PIRILAMPO_GROUPS[stage];visible=!!g&&eligible&&near;
  groups.forEach((m,i)=>{m.setEnabled(visible&&stage===i);if(m.isEnabled()){const q=PIRILAMPO_GROUPS[i];m.position.set(q.x,reducedMotion?0:Math.sin(now*.002)*.10,q.z);m.rotation.y=reducedMotion?0:Math.sin(now*.001)*.12;}});
  marker.setEnabled(eligible&&near);if(a)marker.position.set(a.x,.045,a.z);
 }
 return {refresh,update,status,get actors(){const a=PIRILAMPO_MARKS[stage];return a&&eligible&&near?[a]:[];},dispose(){disposed=true;root.dispose(false,false);mat.dispose();}};
}

import {RAPOSA_MARKS,createRaposaMotion} from './creature-encounter.js';
export function mountRaposaEncounter(scene,parent,blocked,stage,eligible,reducedMotion=false){
 const motion=createRaposaMotion({blocked,stage,eligible});if(!motion)return null;
 const root=new TransformNode('Raposa-de-Bruma · proxy funcional',scene);root.parent=parent;
 const fox=new TransformNode('Raposa · movimento da travessia',scene);fox.parent=root;
 const mat=new StandardMaterial('Raposa · material de prova compartilhado',scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();
 let parts=[];const piece=(x,y,z,w,h,d,color,tilt=0)=>{const m=MeshBuilder.CreateSphere('Raposa · forma estilizada',{diameter:1,segments:6},scene);m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.x=tilt;const c=Color3.FromHexString(color);const colors=[];for(let i=0;i<m.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,colors);m.computeWorldMatrix(true);parts.push(m);};
 piece(0,.42,0,.43,.44,.90,'#a88f7a');piece(0,.55,-.43,.43,.40,.46,'#ad9985');piece(0,.47,-.71,.27,.23,.36,'#e2dacb');for(const sign of [-1,1]){piece(sign*.13,.79,-.43,.16,.34,.15,'#9d8174');piece(sign*.12,.56,-.60,.075,.065,.075,'#344853');for(const z of [-.30,.26])piece(sign*.14,.14,z,.13,.28,.15,'#6e645d');}
 piece(0,.48,.69,.30,.32,.82,'#c1b0aa',-.22);piece(0,.57,1.03,.24,.22,.28,'#ebe4de');const mesh=Mesh.MergeMeshes(parts,true,true);mesh.parent=fox;mesh.material=mat;mesh.isPickable=false;
 const markerMat=new StandardMaterial('Raposa · vestígios de observação',scene);markerMat.diffuseColor=new Color3(.62,.52,.27);markerMat.emissiveColor=new Color3(.15,.11,.04);markerMat.specularColor=Color3.Black();
 const traces=RAPOSA_MARKS.slice(1,3).map((a,index)=>{const k=[];for(const side of [-1,1]){const m=MeshBuilder.CreateDisc('Vestígio · '+index,{radius:.095,tessellation:6},scene);m.rotation.x=Math.PI/2;m.position.set(a.x+side*.18,.048,a.z+side*.13);m.computeWorldMatrix(true);k.push(m);}const m=Mesh.MergeMeshes(k,true,true);m.parent=root;m.material=markerMat;m.isPickable=false;m.setEnabled(false);return m;});
 const marker=MeshBuilder.CreateDisc('Raposa · marca segura',{radius:.25,tessellation:12},scene);marker.parent=root;marker.rotation.x=Math.PI/2;marker.material=markerMat;marker.isPickable=false;marker.setEnabled(false);fox.setEnabled(false);
 let status=motion.snapshot(),near=false,disposed=false;
 function refresh(s,e){motion.refresh(s,e);status=motion.snapshot();}
 function update(p,now){if(disposed)return;status=motion.update(p,now);const a=RAPOSA_MARKS[status.stage];near=Math.hypot(p.x-status.position.x,p.z-status.position.z)<10;fox.setEnabled(near&&status.available&&status.stage<4);fox.position.set(status.position.x,0,status.position.z);mesh.position.y=!reducedMotion&&status.moving?Math.abs(Math.sin(now*.016))*.05:0;
 traces.forEach((m,i)=>m.setEnabled(near&&status.available&&status.stage<4&&status.traces[i]));marker.setEnabled(!!a&&near&&status.available);if(a)marker.position.set(a.x,.045,a.z);
 }
 return {refresh,update,status:()=>({...status,proxy:true}),get actors(){const a=RAPOSA_MARKS[status.stage];return a&&near&&status.available?[a]:[];},dispose(){disposed=true;root.dispose(false,false);mat.dispose();markerMat.dispose();}};
}
