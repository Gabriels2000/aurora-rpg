import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./research-data.js";
import {runeActorAvailable} from "./research-engine.js";
// Tiny floor engravings: one merged mesh per rune, no textures/light sources,
// no obstacle or external asset, and no hidden fake pickups.
export function mountResearchGlyphs(scene,parent,room){
  const root=new TransformNode("Pesquisa · inscrições de "+room,scene);if(parent)root.parent=parent;
  const entries=[...RESEARCH_RUNES,...(room==="academic-basement"?[{id:"first-seal-mechanism",name:"Mecanismo do primeiro selo",actor:"research-seal",room,x:0,z:-35,y:.07,spell:"clarus",strokes:[[-.34,-.34,.34,-.34],[.34,-.34,.34,.34],[.34,.34,-.34,.34],[-.34,.34,-.34,-.34],[-.20,-.20,.20,.20],[.20,-.20,-.20,.20]]}]:[])].filter(r=>r.room===room).map(r=>{
    const mat=new StandardMaterial("Runa · "+r.name,scene);
    mat.specularColor=new Color3(.12,.12,.09);
    const pieces=r.strokes.map(([x1,z1,x2,z2])=>{
      const length=Math.hypot(x2-x1,z2-z1);
      const mesh=MeshBuilder.CreateBox("traço rúnico",{width:.045,height:.024,depth:length+.02},scene);
      mesh.position.set(r.x+(x1+x2)/2,r.y,r.z+(z1+z2)/2);
      mesh.rotation.y=Math.atan2(x2-x1,z2-z1);
      return mesh;
    });
    const mesh=Mesh.MergeMeshes(pieces,true,true);mesh.name="Runa física · "+r.name;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;
    return {r,mesh,mat};
  });
  function refresh(research){
    for(const {r,mesh,mat} of entries){
      const found=r.id==="first-seal-mechanism"?research?.seal:research?.runes?.includes(r.id);
      const color=found?(r.spell==="clarus"?"#b9eaff":"#f4cb76"):"#8d7958";
      mat.diffuseColor=Color3.FromHexString(color);
      mat.emissiveColor=mat.diffuseColor.scale(found ? .58 : .035);
      mesh.setEnabled(runeActorAvailable(r.actor,research));
    }
  }
  refresh(null);
  return {root,actors:RESEARCH_ACTORS.filter(a=>a.room===room),refresh,pulse(time){if(room==="court")for(const {mat} of entries)mat.emissiveColor=mat.diffuseColor.scale(.66+.25*Math.sin(time*.004));},
    dispose(){root.dispose(false,false);for(const e of entries)e.mat.dispose(false,false);}};
}
