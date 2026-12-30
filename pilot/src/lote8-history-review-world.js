// The actual paper cards have persistent locations: source, player's hand,
// or the selected slot. A shared vertex-color material and five batches;
// no new lights, collisions, textures, or extra world simulations.
import {Mesh,MeshBuilder,StandardMaterial,TransformNode,Color3,VertexBuffer,Vector3} from "@babylonjs/core";
import {REVIEW_CARDS,REVIEW_SLOTS} from "./lote8-year1-mission-history-review.js";
export function mountHistoryReview(scene,parent,layout){
 if(!layout)return null;
 const root=new TransformNode("Mezanino · revisão histórica",scene);root.parent=parent;
 const material=new StandardMaterial("Fichas · couro, latão e papel",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.08,.08,.06);
 const parts=[];
 function box(x,y,z,w,h,d,hex){const m=MeshBuilder.CreateBox("Fichas históricas",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);const c=Color3.FromHexString(hex),v=[];for(let i=0;i<m.getTotalVertices();i++)v.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,v);parts.push(m);}
 function merge(name){const m=Mesh.MergeMeshes(parts.splice(0),true,true);m.material=material;m.name=name;m.parent=root;m.isPickable=false;return m;}
 const tables=[layout.source,layout.destination],offset=.88;
 // Separate brightly identifiable edges, with three engraved category bars.
 for(const [j,f] of tables.entries()){
  box(f.x,f.h+.035,f.z+.54,.96*2.7,.045,.30,"#214743");
  for(let i=0;i<3;i++){const x=f.x+(i-1)*offset,c=j?REVIEW_SLOTS[i].color:"#b48a4f";box(x,f.h+.066,f.z+.54,.74,.028,.27,c);box(x,f.h+.086,f.z+.54,.67,.02,.22,"#44362a");for(let k=0;k<=i;k++)box(x+(k-i/2)*.094,f.h+.1,f.z+.64,.043,.01,.027,c);}
  merge(j?"Mesa de classificação":"Bandeja de fichas");
 }
 const cards=REVIEW_CARDS.map((c,i)=>{
  box(0,.022,0,.56,.038,.235,c.color);box(0,.049,0,.51,.02,.205,"#eadcbb");box(0,.064,-.068,.44,.012,.028,c.color);for(let k=0;k<3;k++)box(0,.064,-.024+k*.038,.38-(k===2?.09:0),.012,.016,"#766a54");
  return {id:c.id,index:i,mesh:merge("Ficha de evidência · "+c.id)};
 });
 let record,poses=[];
 function snap(r){record=r;poses=cards.map(c=>{const f=tables[r?.placed.includes(c.id)?1:0],i=r?.placed.includes(c.id)?r.placed.indexOf(c.id):c.index;return {x:f.x+(i-1)*offset,y:f.h+.105,z:f.z+.54,held:r?.held===c.id};});for(let i=0;i<cards.length;i++){const m=cards[i].mesh,p=poses[i];m.rotation.set(0,0,0);m.setEnabled(!p.held);if(!p.held)m.position.set(p.x,p.y,p.z);}}
 function update(pos,hand,yaw=0){if(!pos)return;for(let i=0;i<cards.length;i++){const m=cards[i].mesh,p=poses[i];if(p.held){const q=hand??new Vector3(pos.x+Math.sin(yaw)*.45,pos.y+1.05,pos.z+Math.cos(yaw)*.45);m.position.copyFrom(q);m.position.y+=.12;m.rotation.set(.35,yaw,0);m.setEnabled(true);}else{m.rotation.set(0,0,0);m.setEnabled(Math.hypot(pos.x-p.x,pos.z-p.z)<18);}}}
 snap();return {layout,actors:layout.actors,root,snap,update,status:()=>({held:record?.held??null,placed:record?.placed??[null,null,null],cards:cards.map(c=>({id:c.id,position:c.mesh.position.asArray(),visible:c.mesh.isEnabled()}))}),dispose(){root.dispose(false,false);material.dispose();}};
}
