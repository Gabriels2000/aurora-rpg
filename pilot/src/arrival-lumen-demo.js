// A wand temporarily articulated at Elowen's modeled left-hand grip and
// a separate teaching lantern. No permanent target, quest, extra light,
// collider, texture, or camera; the original baked mentor body is retained.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,VertexBuffer} from "@babylonjs/core";
import {createLote8CastPresentation} from "./lote8-magic-effects.js";
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function mountArrivalLumenDemo(scene,mentor,{reducedMotion=false}={}){
 const root=new TransformNode("Elowen · demonstração de Lumen",scene);
 const wrist=new TransformNode("Elowen · varinha no punho",scene);wrist.parent=root;
 wrist.position.set(mentor.x-.49,.92,mentor.z+.07);
 const frame=new StandardMaterial("Elowen · metal didático",scene);frame.diffuseColor=Color3.White();frame.specularColor=new Color3(.14,.10,.06);
 const crystalMat=new StandardMaterial("Elowen · âmbar didático",scene);crystalMat.diffuseColor=Color3.FromHexString("#a27136");crystalMat.emissiveColor=new Color3(.04,.025,.01);
 const color=(m,hex)=>{const c=Color3.FromHexString(hex),data=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<data.length;i+=4){data[i]=c.r;data[i+1]=c.g;data[i+2]=c.b;data[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,data);return m;};
 const wandPart=MeshBuilder.CreateCylinder("varinha",{height:.51,diameterTop:.024,diameterBottom:.065,tessellation:8},scene);wandPart.rotation.x=Math.PI/2;wandPart.position.z=.255;color(wandPart,"#745335");
 const grip=MeshBuilder.CreateCylinder("cabo",{height:.12,diameter:.082,tessellation:8},scene);grip.rotation.x=Math.PI/2;grip.position.z=.065;color(grip,"#bd9450");
 const wand=Mesh.MergeMeshes([wandPart,grip],true,true);wand.material=frame;wand.parent=wrist;wand.isPickable=false;
 const tip=new TransformNode("Lumen · ponta da Mestra",scene);tip.parent=wrist;tip.position.z=.53;
 const target=new Vector3(mentor.x-1.34,1.18,mentor.z+.83),parts=[];
 const cylinder=(x,y,z,d,h,hex)=>{const m=MeshBuilder.CreateCylinder("lanterna didática",{diameter:d,height:h,tessellation:10},scene);m.position.set(x,y,z);parts.push(color(m,hex));};
 cylinder(target.x,.09,target.z,.53,.18,"#786450");cylinder(target.x,.50,target.z,.095,.85,"#9f7b45");
 cylinder(target.x,.93,target.z,.40,.10,"#bd9959");cylinder(target.x,1.43,target.z,.40,.10,"#bd9959");cylinder(target.x,1.51,target.z,.20,.08,"#bd9959");
 for(let i=0;i<6;i++){const a=i*Math.PI/3,m=MeshBuilder.CreateBox("grade didática",{width:.029,height:.48,depth:.029},scene);m.position.set(target.x+Math.cos(a)*.185,1.18,target.z+Math.sin(a)*.185);parts.push(color(m,"#c5a361"));}
 const lantern=Mesh.MergeMeshes(parts,true,true);lantern.name="Lumen · lanterna efêmera da Mestra";lantern.material=frame;lantern.parent=root;lantern.isPickable=false;
 const orb=MeshBuilder.CreatePolyhedron("Lumen · cristal efêmero",{type:1,size:.24},scene);orb.position.copyFrom(target);orb.material=crystalMat;orb.parent=root;orb.isPickable=false;
 const fx=createLote8CastPresentation(scene,{reducedMotion,useLightPool:false});root.setEnabled(false);
 let active=false,started=0,castStart=0,observed=false,level=0,disposed=false,casts=0,completed=false;
 function start(now){if(disposed||active||!Number.isFinite(now))return false;active=true;started=now;observed=false;completed=false;casts=0;level=0;root.setEnabled(true);wrist.lookAt(target);return true;}
 function update(now){
   if(!active||disposed)return false;const t=Math.max(0,(now-started)/1000);
   const aim=target.clone();aim.y+=reducedMotion?0:(.23*ease(t/.55)-.23*ease((t-.55)/.35));wrist.lookAt(aim);
   if(t>=.62&&!casts){casts++;castStart=now;fx.play(now,{spell:"lumen",learning:true,target});}
   if(casts){wrist.computeWorldMatrix(true);tip.computeWorldMatrix(true);fx.update(now,tip.getAbsolutePosition());}
   const elapsed=casts?(now-castStart)/1000:0;level=ease((elapsed-.70)/.55);
   crystalMat.emissiveColor.set(.04+.96*level,.025+.76*level,.01+.32*level);orb.scaling.setAll(.85+.21*level);
   if(level>=.98)observed=true;
   if(casts&&elapsed>=3.0){completed=true;fx.stop();}
   return true;
 }
 function stop(){if(disposed)return;active=false;fx.stop();root.setEnabled(false);}
 function dispose(){if(disposed)return;stop();disposed=true;fx.dispose();root.dispose(false,false);frame.dispose(false,false);crystalMat.dispose(false,false);}
 const status=()=>({active,observed,completed,level,casts,target:target.asArray(),wandTip:tip.getAbsolutePosition().asArray(),effect:fx.status(),lights:0});
 return {start,update,stop,dispose,status};
}
