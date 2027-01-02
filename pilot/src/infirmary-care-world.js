// Tiny reusable object on the actual cabinet. No clinician/student targeting,
// health effect, extra light, particles, texture, or collidable floor prop.
import {Color3,MeshBuilder,StandardMaterial,TransformNode} from '@babylonjs/core';
import {CARE_STATION,careCount} from './infirmary-care.js';
export function mountInfirmaryCare(scene,parent,layout,{initialRecord,clock=()=>performance.now()}={}){
 if(!layout)return null;const root=new TransformNode('Enfermaria • simulacro da Primeira Luz',scene);root.parent=parent;
 const {x,y,z}=CARE_STATION.target,mat=(name,hex,glow=0)=>{const m=new StandardMaterial(name,scene),c=Color3.FromHexString(hex);m.diffuseColor=c;m.specularColor=Color3.Black();m.emissiveColor=c.scale(glow);return m;};
 const brass=mat('Simulacro • latão','#a78a59'),light=mat('Simulacro • luz','#e4b568',.50),shieldMat=mat('Simulacro • película','#68b8f3',.65);shieldMat.alpha=.65;
 const add=(m,material,px,py,pz)=>{m.parent=root;m.position.set(px,py,pz);m.material=material;m.isPickable=false;m.checkCollisions=false;return m;};
 const plate=add(MeshBuilder.CreateBox('Simulacro • suporte',{width:.35,height:.055,depth:.20},scene),brass,x,y-.17,z);
 const pedestal=add(MeshBuilder.CreateCylinder("Simulacro • pé do núcleo",{height:.13,diameter:.13,tessellation:8},scene),brass,x,y-.075,z);
 const crystal=add(MeshBuilder.CreatePolyhedron('Simulacro • núcleo',{type:1,size:.12},scene),light,x,y,z);crystal.scaling.y=1.45;
 const seal=add(MeshBuilder.CreateBox('Simulacro • ficha de conferência',{width:.12,height:.012,depth:.13},scene),brass,x+.25,y-.191,z);
 const shield=add(MeshBuilder.CreateTorus('Simulacro • Custodia',{diameter:.46,thickness:.026,tessellation:18},scene),shieldMat,x,y,z+.16);shield.rotation.x=Math.PI/2;
 const pulse=add(MeshBuilder.CreateSphere('Simulacro • pulso fictício',{diameter:.08,segments:8},scene),light,x,y,z+.62);
 let disposed=false,stage=0,start=null,deflected=false;
 function pose(t){shield.setEnabled(t>0&&t<1);pulse.setEnabled(t>0&&t<1);pulse.position.z=z+.62-(t<.5?t*2:(1-t)*2)*.38;shield.scaling.setAll(1+Math.sin(t*Math.PI)*.12);if(t>=.5)deflected=true;if(t===1){light.diffuseColor=Color3.FromHexString('#8dd4bf');light.emissiveColor=light.diffuseColor.scale(.35);}}
 function refresh(r){stage=careCount(r);if(start!==null)return;shield.setEnabled(false);pulse.setEnabled(false);light.diffuseColor=Color3.FromHexString(stage>=3?'#8dd4bf':'#e4b568');light.emissiveColor=light.diffuseColor.scale(.35);seal.setEnabled(stage>=2);}
 function animate(now=clock()){if(disposed||stage<3)return false;start=now;deflected=false;pose(.01);return true;}
 function update(now=clock()){if(start===null)return;const t=Math.max(0,Math.min(1,(now-start-180)/1300));pose(t);if(t===1)start=null;}
 refresh(initialRecord);
 return {root,layout,actors:[layout.actor],refresh,animate,update,settled:()=>stage>=3&&start===null,snapshot(){const m=root.getChildMeshes();return {stage,settled:stage>=3&&start===null,deflected,shieldVisible:shield.isEnabled(),pulseVisible:pulse.isEnabled(),triangles:m.reduce((n,x)=>n+x.getTotalIndices()/3,0),batches:m.length,lights:0};},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of [brass,light,shieldMat])m.dispose(false,false);}};
}
