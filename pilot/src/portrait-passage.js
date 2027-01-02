// Two real top-hinged panels on existing common-gallery walls. Each panel
// raises overhead, leaving its original floor footprint clear. No teleport,
// external assets, extra lights, puzzle item or separate sector.
import {Mesh,MeshBuilder,TransformNode,VertexBuffer} from "@babylonjs/core";
import {PORTRAIT_PASSAGE as p,passageSweep} from "./portrait-passage-state.js";
export function mountPortraitPassage(scene,parent,{wood,trim,painting,initialOpen=false,reducedMotion=false}){
 const root=new TransformNode("Atalho local • painéis articulados",scene);root.parent=parent;
 const pivots=[];
 function panel(z,portrait){
  const pivot=new TransformNode("Dobradiça da circulação",scene);pivot.parent=root;pivot.position.set(p.x,2.62,z);
  const box=(name,material,x,y,depth,w,h,d)=>{const mesh=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);mesh.parent=pivot;mesh.position.set(x,y,depth);mesh.material=material;mesh.isPickable=false;return mesh;};
  box("Painel de passagem",wood,0,-1.29,0,p.half*2,2.58,.20);
  // Build in pivot-local space. One brass batch on each leaf, including
  // the hinge barrels and the raised frame, follows its physical pivot.
  const fittings=[];
  function rail(x,y,w,h,angle=0){
    const m=box("Friso",trim,x,y,portrait?.139:-.139,w,h,.052);
    m.parent=null;m.rotation.z=angle;fittings.push(m);
  }
  for(const side of [-1,1]){
    rail(side*.984,-1.24,.078,2.18);
    rail(side*.87,-.14,.115,.115,Math.PI/4);
    rail(side*.87,-2.37,.115,.115,Math.PI/4);
    const pin=MeshBuilder.CreateCylinder("Gonzo",{height:.42,diameter:.105,tessellation:10},scene);
    pin.rotation.z=Math.PI/2;pin.position.set(side*.72,-.056,portrait?.112:-.112);fittings.push(pin);
  }
  rail(0,-.18,2.08,.074);
  rail(0,-2.33,2.08,.074);
  rail(0,-2.48,2.17,.048);
  const frame=Mesh.MergeMeshes(fittings,true,true);
  frame.name="Moldura e dobradiças";frame.material=trim;frame.parent=pivot;frame.isPickable=false;
  if(portrait){
   const picture=MeshBuilder.CreatePlane("Retrato articulado",{width:1.86,height:2.05,sideOrientation:Mesh.DOUBLESIDE},scene);
   picture.parent=pivot;picture.position.set(0,-1.24,.116);picture.material=painting;picture.isPickable=false;
   const uv=picture.getVerticesData(VertexBuffer.UVKind).slice(),index=2;
   for(let j=0;j<uv.length;j+=2){uv[j]=(uv[j]*.94+.03+index%2)/2;uv[j+1]=(uv[j+1]*.94+.03+1-Math.floor(index/2))/2;}
   picture.setVerticesData(VertexBuffer.UVKind,uv);
  }
  pivots.push({pivot,sign:portrait?-1:1});
 }
 panel(p.portraitZ,true);panel(p.trophyZ,false);
 let target=!!initialOpen,amount=target?1:0,last=null,disposed=false;
 function draw(){
  const eased=amount*amount*(3-2*amount);
  for(const entry of pivots)entry.pivot.rotation.x=entry.sign*eased*Math.PI/2;
 }
 draw();
 return {
  root,
  get passable(){return !disposed&&target&&amount>=.999;},
  get open(){return target;},
  blocksSwing(x,z){return !disposed&&((target&&amount<.999)||(!target&&amount>.001))&&passageSweep(x,z);},
  setOpen(value){if(disposed)return;value=!!value;if(value===target)return;target=value;if(reducedMotion){amount=target?1:0;draw();}},
  update(now){
   if(disposed)return;const dt=last===null?0:Math.max(0,Math.min(.25,now-last));last=now;
   const next=target?Math.min(1,amount+dt/.52):Math.max(0,amount-dt/.52);
   if(next!==amount){amount=next;draw();}
  },
  snapshot(){return{open:target,passable:this.passable,amount,panelMeshes:root.getChildMeshes(false).length};},
  dispose(){if(disposed)return;disposed=true;root.dispose(false,false);}
 };
}
