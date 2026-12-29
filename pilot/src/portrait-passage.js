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
  box("Travessa do painel",trim,0,-2.46,.116,p.half*2-.20,.12,.065);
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
 function draw(){for(const entry of pivots)entry.pivot.rotation.x=entry.sign*amount*Math.PI/2;}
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
