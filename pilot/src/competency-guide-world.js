import {reflectionReady} from "./journey-reflection.js";
import {MeshBuilder,Mesh,StandardMaterial,Color3,VertexBuffer,TransformNode} from "@babylonjs/core";
export function mountCompetencyGuide(scene,parent,layout){
 if(!layout)return null;const root=new TransformNode("Coordenação · guia de competências",scene);root.parent=parent;
 const mat=new StandardMaterial("Papel de registro acadêmico",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.07,.06,.04);
 const meshes=layout.actors.map((a,i)=>{
  const f=a.prop,parts=[],box=(x,y,z,w,h,d,hex)=>{const m=MeshBuilder.CreateBox(a.label,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);const c=Color3.FromHexString(hex),v=[];for(let k=0;k<m.getTotalVertices();k++)v.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,v);parts.push(m);};
  const x=f.x+(i===4?.46:0),z=f.z+(i===4?-.28:.26),y=f.h+.045;box(x,y,z,.63,.045,.40,["#2e7169","#986148","#739a5c","#776598","#23494a"][i]);box(x,y+.034,z,.58,.024,.34,"#e6d5a4");for(let k=0;k<4;k++)box(x,y+.05,z-.105+k*.065,.41-(k===3?.08:0),.008,.014,"#927548");if(i===4)box(x-.29,y+.01,z,.05,.085,.39,"#ad854d");
  const merged=Mesh.MergeMeshes(parts,true,true);merged.name=a.id;merged.parent=root;merged.material=mat;merged.isPickable=false;return merged;
 });
 let step=0;function refresh(record,assessment){step=record?.guide?.length??0;for(let i=0;i<4;i++)meshes[i].setEnabled(i>=step);meshes[4].setEnabled(step>=4);if(step===5&&reflectionReady(assessment)){const stage=assessment.reflection?.length??0;if(stage===0)meshes[0].setEnabled(true);if(stage===1)meshes[1].setEnabled(true);}}
 refresh(undefined);return {layout,actors:layout.actors,refresh,status:()=>({step,visible:meshes.map(m=>m.isEnabled())}),dispose(){root.dispose(false,false);mat.dispose();}};
}
