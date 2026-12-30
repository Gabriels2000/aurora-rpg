// Three permanently carved floor reference medallions. One visible batch per
// reference, no lights/textures, no new colliders or shortcut to a locked room.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
import {trailActors,trailEligible,trailView} from "./lote8-year1-mission-trail.js";
export function mountTrailLandmarks(scene,parent,plan,blocked,location){
 const actors=trailActors(plan,blocked,location),root=new TransformNode("Marcos de retorno",scene);root.parent=parent;
 let visible=false;
 const entries=actors.map((a,index)=>{
   const mat=new StandardMaterial("Metal dos marcos · "+a.id,scene);mat.specularColor=new Color3(.1,.09,.05);
   const ring=MeshBuilder.CreateTorus("Aro gravado",{diameter:.82,thickness:.075,tessellation:20},scene);
   ring.position.set(a.x,.075,a.z);
   const signs=[];
   // Bars distinguish the three locations without reliance on text or colour.
   for(let j=0;j<=index;j++){
    const stroke=MeshBuilder.CreateBox("Gravação",{width:.055,height:.025,depth:.31},scene);
    stroke.position.set(a.x+(j-index/2)*.14,.078,a.z);signs.push(stroke);
   }
   const mesh=Mesh.MergeMeshes([ring,...signs],true,true);
   mesh.name="Marco físico · "+a.id;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;
   return {a,mesh,mat};
 });
 function refresh(progress,facts){
  visible=trailEligible(progress,facts);root.setEnabled(visible);const v=trailView(progress?.returnTrail),visited=new Set(progress?.returnTrail?.visits??[]);
  for(const {a,mat} of entries){
   const color=a.id===v.next?"#F5D07E":visited.has(a.id)?"#69AFA5":"#8F795B";
   mat.diffuseColor=Color3.FromHexString(color);
   mat.emissiveColor=mat.diffuseColor.scale(.12);
   if(a.id===v.next)mat.emissiveColor=mat.diffuseColor.scale(.30);
  }
 }
 root.setEnabled(false);
 return {actors,refresh,get visible(){return visible;},dispose(){root.dispose(false,false);for(const {mat} of entries)mat.dispose(false,false);}};
}
