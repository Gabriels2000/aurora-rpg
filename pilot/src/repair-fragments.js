import {Mesh,MeshBuilder} from "@babylonjs/core";
export function createRepairFragments(scene,parent,material,{centerY=.26,markMaterial=material}={}){
 const pieces=Array.from({length:3},(_,i)=>{const a=i*Math.PI*2/3,m=MeshBuilder.CreateCylinder("Refectio · fragmento de disco",{diameter:.38,height:.085,tessellation:18,arc:1/3,enclose:true},scene);m.parent=parent;m.material=material;m.isPickable=false;
  let mark;if(i===0){mark=MeshBuilder.CreateCylinder("Refectio · marca curva",{diameter:.052,height:.012,tessellation:10},scene);}
  else if(i===1){const h=MeshBuilder.CreateBox("dentado-h",{width:.055,height:.012,depth:.02},scene),v=MeshBuilder.CreateBox("dentado-v",{width:.02,height:.012,depth:.048},scene);h.position.x=.012;v.position.z=.014;mark=Mesh.MergeMeshes([h,v],true,true);}
  else mark=MeshBuilder.CreateCylinder("Refectio · marca triangular",{diameter:.063,height:.012,tessellation:3},scene);
  mark.parent=m;mark.material=markMaterial;mark.position.set(.052,.049,-.090);mark.isPickable=false;
  return {m,a,dx:Math.cos(a+Math.PI/3)*.135,dz:Math.sin(a+Math.PI/3)*.135};});
 function update(amount){const e=Math.max(0,Math.min(1,amount));for(const {m,a,dx,dz} of pieces){m.position.set(dx*(1-e),centerY+.035*Math.sin(Math.PI*e),dz*(1-e));m.rotation.y=a+.27*(1-e);}}
 update(0);return {update,gap:()=>pieces.reduce((sum,p)=>sum+Math.hypot(p.m.position.x,p.m.position.z),0),count:()=>pieces.length};
}
