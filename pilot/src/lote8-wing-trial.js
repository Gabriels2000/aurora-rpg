// Original articulated paper-and-brass flying construct, NOT an animal.
// It is a supervised lightweight object for the already demonstrated Motus.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {trainingPulseLayout} from "./lote8-training-pulse.js";
import {createBookTrial} from "./lote8-book-trial.js";
import {practiceCoherent} from "./practice-progress.js";
export const WING_TRIAL_ACTOR="training-wing-voluntary",WING_TARGET="training-wing-construct",WING_DAMAGE=7,WING_RESISTANCE=4;
export const validWingTrial=r=>r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&Number.isInteger(r.remaining)&&r.remaining>=0&&r.remaining<WING_RESISTANCE;
export const wingTrialEligible=(practice,facts)=>facts?.registered===true&&facts.light===true&&facts.accessEvents?.includes("defense-orientation")===true&&facts.practiceLessons?.includes("motus")===true&&practiceCoherent(practice,facts)&&practice?.completed?.includes("motus")===true;
export const wingTrialCoherent=(record,practice,facts)=>validWingTrial(record)&&(record===undefined||wingTrialEligible(practice,facts));
export const WING_PROFILE=Object.freeze({flight:true,resistance:WING_RESISTANCE,damage:WING_DAMAGE,spell:"motus",spellName:"Motus",name:"simulacro",targetId:WING_TARGET,targetKind:"training-wing-target",validRecord:validWingTrial});
export function wingTrialLayout(plan,blocked){
 const pulse=trainingPulseLayout(plan,blocked);if(!pulse)return null;
 const {room,center,radius}=pulse;
 // The west/east approaches are reserved by the book and the old pulse.
 // Choose the first legal perpendicular approach and check the full route.
 for(const sign of [-1,1]){
  const actor={id:WING_TRIAL_ACTOR,kind:"training-wing-control",label:"Simulacro alado · treino voluntário",x:center.x,z:center.z+sign*(radius+.82),radius:1.15,roomId:room.id};
  if(actor.z<room.minZ+.34||actor.z>room.maxZ-.34||blocked(actor.x,actor.z))continue;
  let clear=true;for(let i=0;i<=25;i++)if(blocked(center.x,center.z+(actor.z-center.z)*i/25)){clear=false;break;}
  if(clear)return Object.freeze({room,center:Object.freeze({...center}),radius,actor:Object.freeze(actor)});
 }
 return null;
}
export function mountWingTrial(scene,parent,layout,options={}){
 if(!layout)return null;
 const root=new TransformNode("Simulacro alado · treino original",scene);root.parent=parent;
 const body=new TransformNode("Simulacro · eixo",scene);body.parent=root;
 const mat=new StandardMaterial("Simulacro · pergaminho e latão",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.08,.06,.035);mat.backFaceCulling=false;
 const warn=new StandardMaterial("Simulacro · ponto de mergulho",scene);warn.diffuseColor=new Color3(.84,.35,.05);warn.emissiveColor=new Color3(.55,.17,.03);warn.backFaceCulling=false;
 function colored(m,hex){const c=Color3.FromHexString(hex),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);return m;}
 function box(x,y,z,w,h,d,hex,ry=0){const m=MeshBuilder.CreateBox("Simulacro · eixo metálico",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.y=ry;return colored(m,hex);}
 function facets(points,indices,hex){const m=new Mesh("Simulacro · papel dobrado",scene),p=points.flat(),normals=[];VertexData.ComputeNormals(p,indices,normals);const data=new VertexData();data.positions=p;data.indices=indices;data.normals=normals;data.uvs=points.flatMap(q=>[Math.abs(q[0]),q[2]+.3]);data.applyToMesh(m);return colored(m,hex);}
 function join(parts,node){const m=Mesh.MergeMeshes(parts,true,true);m.parent=node;m.material=mat;m.isPickable=false;return m;}
 const core=MeshBuilder.CreatePolyhedron("Simulacro · cristal inerte",{type:1,size:.24},scene);core.scaling.set(.78,1.05,1.45);
 const center=join([colored(core,"#9379be"),box(0,-.08,0,.17,.09,.46,"#7a5b35"),box(0,.04,.14,.20,.065,.09,"#d4aa69"),box(0,.04,-.14,.20,.065,.09,"#d4aa69")],body);
 function wing(side){const pivot=new TransformNode("Simulacro · asa de pergaminho",scene);pivot.parent=body;pivot.position.x=side*.13;
  const points=[[0,0,-.17],[side*.35,.10,-.25],[side*.74,.03,-.14],[side*.52,-.07,.15],[side*.18,.02,.24],[side*.24,.13,-.02]];
  const mesh=join([facets(points,[0,1,5,1,2,5,2,3,5,3,4,5,4,0,5],"#e8d6a2"),box(side*.29,.055,-.10,.58,.034,.04,"#a78044",side*.10),box(side*.13,.055,.08,.24,.03,.035,"#af8e57",-side*.32)],pivot);
  return {pivot,mesh,side};
 }
 const wings=[wing(-1),wing(1)],hoop=new Mesh("Simulacro · marca de mergulho",scene),v=new VertexData(),p=[],n=[],idx=[];
 for(let i=0;i<32;i++){const a=i*Math.PI/16;for(const r of [.56,.62]){p.push(Math.cos(a)*r,0,Math.sin(a)*r);n.push(0,1,0);}const j=i*2,k=((i+1)%32)*2;idx.push(j,k,k+1,j,k+1,j+1);}
 v.positions=p;v.normals=n;v.indices=idx;v.applyToMesh(hoop);hoop.parent=root;hoop.material=warn;hoop.isPickable=false;hoop.setEnabled(false);
 const controller=createBookTrial(layout,{...options,profile:WING_PROFILE});let disposed=false;
 function render(){const s=controller.snapshot(),parked=s.phase==="idle"||s.phase==="complete",a=parked?layout.actor:s.position;body.position.set(a.x,parked?1.3:s.height,a.z);body.rotation.y=s.heading;
  // The actual model height equals the central cast target, including bob.
  const flap=parked?.15:s.phase==="warning"?.22:s.phase==="lunge"?.92:.58;
  for(const w of wings)w.pivot.rotation.z=w.side*(flap+(options.reducedMotion?0:Math.sin(s.clock*10)*.35));
  body.rotation.x=s.phase==="lunge"?.22:0;hoop.setEnabled(s.phase==="warning"||s.phase==="lunge");if(hoop.isEnabled()&&s.destination)hoop.position.set(s.destination.x,.10,s.destination.z);
 }
 render();
 return {actors:[layout.actor],isActive:controller.active,isAnimating:controller.isAnimating,start(...args){const ok=controller.start(...args);render();return ok;},cancel(){const ok=controller.cancel();render();return ok;},update(...args){controller.update(...args);render();},prepareCast:controller.prepareCast,commitCast(r){const ok=controller.commitCast(r);render();return ok;},syncImpact(fx){controller.syncImpact(fx);render();},snapshot(){return {...controller.snapshot(),visible:body.isEnabled(),warning:hoop.isEnabled(),triangles:center.getTotalIndices()/3+wings.reduce((k,w)=>k+w.mesh.getTotalIndices()/3,0)+hoop.getTotalIndices()/3,batches:4};},dispose(){if(disposed)return;disposed=true;root.dispose();mat.dispose();warn.dispose();}};
}
