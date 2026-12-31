// Two miniature relief models on the aisle-facing sides of the real
// label shelves. Fit inside the existing collision margin; no extra collider,
// texture, light or writable material/plant inventory.
import {Mesh,MeshBuilder,StandardMaterial,Color3,Vector3,VertexBuffer,TransformNode,Quaternion} from "@babylonjs/core";
import {ROOTS_MODELS,ROOTS_ACTORS,rootsPracticeAvailable,rootsActors} from "./year2-herbology-roots.js";
const palette={wood:"#633d2c",soil:"#3e3830",rim:"#af884d",root:"#ddc39d",tip:"#aa926a",stem:"#6d8d59"};
export function mountYear2Roots(scene,parent,progress,facts){
 if(!rootsPracticeAvailable(progress,facts))return null;
 const root=new TransformNode("year2-roots-replicas",scene);root.parent=parent;
 const material=new StandardMaterial("year2-roots-local-pigment",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.09,.07,.04);
 const entries=[];
 const tint=(m,color)=>{const c=Color3.FromHexString(palette[color]),data=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<data.length;i+=4)data.set([c.r,c.g,c.b,1],i);m.setVerticesData(VertexBuffer.ColorKind,data);m.material=material;m.isPickable=false;return m;};
 for(const [i,spec] of ROOTS_MODELS.entries()){
  const side=Math.sign(spec.shelf.x),face=spec.shelf.x-side*(spec.shelf.w/2+.012),z0=spec.shelf.z,y0=.38,parts=[];
  const box=(color,x,y,z,w,h,d)=>{const m=tint(MeshBuilder.CreateBox("roots-panel",{width:w,height:h,depth:d},scene),color);m.position.set(x,y,z);parts.push(m);};
  const segment=(color,u0,v0,u1,v1,d0,d1)=>{
   const a=new Vector3(face-side*.065,y0+v0,z0+u0),b=new Vector3(face-side*.065,y0+v1,z0+u1),dir=b.subtract(a),m=tint(MeshBuilder.CreateCylinder("root-segment",{height:dir.length(),diameterBottom:d0,diameterTop:d1,tessellation:5},scene),color);
   m.position=a.add(b).scale(.5);m.rotationQuaternion=Quaternion.Identity();Quaternion.FromUnitVectorsToRef(Vector3.Up(),dir.normalize(),m.rotationQuaternion);parts.push(m);
  };
  box("wood",face,y0,z0,.046,.56,.95);box("soil",face-side*.026,y0,z0,.018,.48,.85);
  for(const z of [-.44,.44])box("rim",face-side*.038,y0,z0+z,.03,.53,.026);
  for(const y of [-.254,.254])box("rim",face-side*.038,y0+y,z0,.03,.025,.90);
  // Stem and root architecture are explicit; the model does not label a
  // real species, and neither specimen can be harvested.
  segment("stem",0,.19,0,.10,.04,.055);
  if(i===0){
   segment("root",0,.10,0,-.095,.088,.055);segment("root",0,-.095,.035,-.22,.055,.020);
   for(const sign of [-1,1]){segment("root",0,.055,sign*.13,-.025,.043,.028);segment("tip",sign*.13,-.025,sign*.29,-.10,.028,.008);segment("tip",0,-.05,sign*.14,-.19,.033,.008);}
  }else{
   for(const [j,u] of [-.29,-.18,-.07,.08,.19,.29].entries()){segment("root",0,.10,u*.58,-.035,.033,.026);segment("tip",u*.58,-.035,u,-.21+(j%2)*.025,.026,.010);}
  }
  // One merged mesh per relief, reusable vertex pigments.
  const m=Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(!m)throw Error("Falha na réplica de raízes");m.name=spec.id+"-relief";m.parent=root;m.material=material;m.isPickable=false;entries.push(m);
 }
 // The former comparison anchor overlapped the general Viveiro sign and
 // was impossible to select even at zero distance. Mark the newly distinct
 // free aisle position with a low bronze inlay, only during comparison.
 const marker=tint(MeshBuilder.CreateDisc("year2-roots-comparison-inlay",{radius:.34,tessellation:12},scene),"rim");marker.rotation.x=Math.PI/2;
 const comparison=ROOTS_ACTORS[2];marker.position.set(comparison.x,.056,comparison.z);marker.parent=root;
 marker.setEnabled(rootsActors(progress,facts).some(a=>a.id===comparison.id));
 let allowed=true,disposed=false,currentProgress=progress,currentFacts=facts;
 return {root,refresh(p,f){if(disposed)return;currentProgress=p;currentFacts=f;allowed=rootsPracticeAvailable(p,f);root.setEnabled(allowed);marker.setEnabled(allowed&&rootsActors(p,f).some(a=>a.id===comparison.id));},get actors(){return allowed&&!disposed?rootsActors(currentProgress,currentFacts):[];},snapshot(){return {enabled:allowed&&!disposed,models:entries.map(m=>({id:m.name,vertices:m.getTotalVertices(),triangles:m.getTotalIndices()/3})),triangles:entries.reduce((a,m)=>a+m.getTotalIndices()/3,0)+(marker.isEnabled()?marker.getTotalIndices()/3:0),comparisonMarker:marker.isEnabled(),lights:0};},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose();}};
}
