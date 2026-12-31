import {MeshBuilder,Mesh,TransformNode,StandardMaterial,Color3} from '@babylonjs/core';
import {createLumifelisMotion,LUMIFELIS_MARKS} from './creature-encounter.js';
import {creatureArt} from "./creature-art.js";

export function mountLumifelisEncounter(scene,parent,blocked,stage,eligible,reducedMotion=false){
 const motion=createLumifelisMotion({blocked,stage,eligible});if(!motion)return null;
 const root=new TransformNode('Lumifelis · pelagem lunar',scene);root.parent=parent;
 const mat=new StandardMaterial('Lumifelis · material',scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.08,.05,.08);

 const art=creatureArt(scene,root,mat,"lumifelis");
 const marker=MeshBuilder.CreateDisc('Marca segura de observação',{radius:.29,tessellation:12},scene);marker.parent=parent;marker.rotation.x=Math.PI/2;const markerMat=new StandardMaterial('Marca · jardim',scene);markerMat.diffuseColor=new Color3(.76,.63,.33);markerMat.specularColor=Color3.Black();marker.material=markerMat;marker.isPickable=false;root.setEnabled(false);marker.setEnabled(false);
 let status=motion.snapshot(),near=false,disposed=false;
 function refresh(stage,eligible){motion.refresh(stage,eligible);}
 function update(position,now){if(disposed)return;status=motion.update(position,now);near=Math.hypot(position.x-status.position.x,position.z-status.position.z)<13;root.position.set(status.position.x,0,status.position.z);root.rotation.y=status.yaw;root.setEnabled(status.available&&near);if(!reducedMotion&&near)art.pose(now,!status.settled);const a=LUMIFELIS_MARKS[status.stage];marker.setEnabled(!!a&&status.available&&near&&(status.stage===2||status.visible&&status.settled));if(a)marker.position.set(a.x,.045,a.z);}
 return {refresh,update,get actors(){const a=LUMIFELIS_MARKS[status.stage];return a&&status.available&&near&&(status.stage===2||status.visible&&status.settled)?[a]:[];},status:()=>({...status,proxy:false,active:root.isEnabled()}),dispose(){disposed=true;root.dispose(false,false);marker.dispose();mat.dispose();markerMat.dispose();}};
}

import {PIRILAMPO_MARKS,PIRILAMPO_GROUPS} from './creature-encounter.js';
// Original simplified live sprites as 3D emissive faceted insects. One
// shared material, one batch per group, one active; never a dynamic light.
export function mountPirilampoEncounter(scene,parent,blocked,initialStage,initialEligible,reducedMotion=false){
 if([...PIRILAMPO_MARKS,...PIRILAMPO_GROUPS].some(a=>blocked(a.x,a.z)))return null;
 const root=new TransformNode('Pirilampo-real · observação viva',scene);root.parent=parent;
 const mat=new StandardMaterial('Pirilampo-real · material emissivo compartilhado',scene);mat.diffuseColor=new Color3(1,1,1);mat.emissiveColor=new Color3(.19,.15,.03);mat.specularColor=Color3.Black();
 const swarms=PIRILAMPO_GROUPS.map(g=>creatureArt(scene,root,mat,"pirilampo",g.count));
 const groups=swarms.map(({mesh})=>{mesh.setEnabled(false);return mesh;});
 const marker=MeshBuilder.CreateDisc('Marca de observação do pirilampo',{radius:.25,tessellation:12},scene);marker.parent=root;marker.rotation.x=Math.PI/2;marker.material=mat;marker.isPickable=false;marker.setEnabled(false);
 let stage=initialStage,eligible=initialEligible,visible=false,near=false,disposed=false;
 const status=()=>({stage,available:eligible,visible,count:visible?PIRILAMPO_GROUPS[stage]?.count??0:0,proxy:false});
 function refresh(s,e){stage=s;eligible=e;visible=false;groups.forEach(m=>m.setEnabled(false));}
 function update(p,now){if(disposed)return;const a=PIRILAMPO_MARKS[stage];near=!!a&&Math.hypot(p.x-a.x,p.z-a.z)<8;const g=PIRILAMPO_GROUPS[stage];visible=!!g&&eligible&&near;
  groups.forEach((m,i)=>{m.setEnabled(visible&&stage===i);if(m.isEnabled()){if(!reducedMotion)swarms[i].pose(now);const q=PIRILAMPO_GROUPS[i];m.position.set(q.x,reducedMotion?0:Math.sin(now*.002)*.10,q.z);m.rotation.y=reducedMotion?0:Math.sin(now*.001)*.12;}});
  marker.setEnabled(eligible&&near);if(a)marker.position.set(a.x,.045,a.z);
 }
 return {refresh,update,status,get actors(){const a=PIRILAMPO_MARKS[stage];return a&&eligible&&near?[a]:[];},dispose(){disposed=true;root.dispose(false,false);mat.dispose();}};
}

import {RAPOSA_MARKS,createRaposaMotion} from './creature-encounter.js';
export function mountRaposaEncounter(scene,parent,blocked,stage,eligible,reducedMotion=false){
 const motion=createRaposaMotion({blocked,stage,eligible});if(!motion)return null;
 const root=new TransformNode('Raposa-de-Bruma · pelagem de bruma',scene);root.parent=parent;
 const fox=new TransformNode('Raposa · movimento da travessia',scene);fox.parent=root;
 const mat=new StandardMaterial('Raposa · material compartilhado',scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();


 const art=creatureArt(scene,fox,mat,"raposa"),mesh=art.mesh;mesh.rotation.y=Math.PI;
 const markerMat=new StandardMaterial('Raposa · vestígios de observação',scene);markerMat.diffuseColor=new Color3(.62,.52,.27);markerMat.emissiveColor=new Color3(.15,.11,.04);markerMat.specularColor=Color3.Black();
 const traces=RAPOSA_MARKS.slice(1,3).map((a,index)=>{const k=[];for(const side of [-1,1]){const m=MeshBuilder.CreateDisc('Vestígio · '+index,{radius:.095,tessellation:6},scene);m.rotation.x=Math.PI/2;m.position.set(a.x+side*.18,.048,a.z+side*.13);m.computeWorldMatrix(true);k.push(m);}const m=Mesh.MergeMeshes(k,true,true);m.parent=root;m.material=markerMat;m.isPickable=false;m.setEnabled(false);return m;});
 const marker=MeshBuilder.CreateDisc('Raposa · marca segura',{radius:.25,tessellation:12},scene);marker.parent=root;marker.rotation.x=Math.PI/2;marker.material=markerMat;marker.isPickable=false;marker.setEnabled(false);fox.setEnabled(false);
 let status=motion.snapshot(),near=false,disposed=false;
 function refresh(s,e){motion.refresh(s,e);status=motion.snapshot();}
 function update(p,now){if(disposed)return;status=motion.update(p,now);const a=RAPOSA_MARKS[status.stage];near=Math.hypot(p.x-status.position.x,p.z-status.position.z)<10;fox.setEnabled(near&&status.available&&status.stage<4);fox.position.set(status.position.x,0,status.position.z);mesh.position.y=!reducedMotion&&status.moving?Math.abs(Math.sin(now*.016))*.05:0;if(!reducedMotion&&near)art.pose(now,status.moving);
 traces.forEach((m,i)=>m.setEnabled(near&&status.available&&status.stage<4&&status.traces[i]));marker.setEnabled(!!a&&near&&status.available);if(a)marker.position.set(a.x,.045,a.z);
 }
 return {refresh,update,status:()=>({...status,proxy:false}),get actors(){const a=RAPOSA_MARKS[status.stage];return a&&near&&status.available?[a]:[];},dispose(){disposed=true;root.dispose(false,false);mat.dispose();markerMat.dispose();}};
}
