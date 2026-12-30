import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
import {DETENTION_TYPES,currentDetention,detentionTaskActor} from "./detention.js";
// A small pooled visual set. The target indicator is not a spell, light or
// teleport. Props change physically after each manual action at its station.
export function mountDetentionWorld(scene,parent,plan){
 const root=new TransformNode("detention-manual-props",scene);root.parent=parent;
 const mat=(name,hex)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.07);return m;};
 const materials={wood:mat("detention-wood","#87593f"),straw:mat("detention-straw","#b8a074"),dust:mat("detention-dust","#706454"),paper:mat("detention-paper","#e0d2a9"),cloth:mat("detention-cloth","#77899a"),metal:mat("detention-metal","#ab8660"),marker:mat("detention-marker","#8d704d")};
 const items=[];
 function box(name,x,y,z,w,h,d,m){const mesh=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);mesh.parent=root;mesh.position.set(x,y,z);mesh.material=materials[m];mesh.isPickable=false;items.push(mesh);return mesh;}
 // Same collision footprints as the plan; economical manually authored
 // work benches, cabinets, cubbies and an instruction board.
 const staticParts=[];
 function part(name,x,y,z,w,h,d,m){const b=box(name,x,y,z,w,h,d,m);staticParts.push(b);return b;}
 for(const f of plan?.props.filter(p=>p.detentionFurniture)??[]){
   const {kind,x,z,w,d,h}=f;
   if(kind==="desk"||kind==="reading"){
    part("workbench-top",x,h-.06,z,w,.12,d,"wood");
    for(const a of [-1,1])for(const b of [-1,1])part("workbench-leg",x+a*w*.40,(h-.12)/2,z+b*d*.35,.13,h-.12,.13,"wood");
    part("workbench-brace",x,.22,z,w*.82,.10,.13,"wood");
   }else if(kind==="cabinet"||kind==="shelf"){
    part("cabinet-back",x-w*.38,h*.5,z,.12,h,d,"wood");
    for(const a of [-1,1])part("cabinet-side",x,h*.50,z+a*d*.45,w,h,.10,"wood");
    for(const yy of [.12,h*.45,h*.72,h-.05])part("shelf",x,yy,z,w,.1,d,"wood");
    for(const yy of [.30,h*.55,h*.82])part("shelf-box",x+.03,yy,z,w*.68,.27,d*.69,"cloth");
   }else if(kind==="board"){
    part("disciplinary-board",x,h*.52,z,w,h*.72,.12,"wood");
    part("posted-rules",x,h*.54,z+.075,w*.85,h*.55,.035,"paper");
   }else{
    part("storage-crate",x,h*.50,z,w,h,d,"wood");
    for(const a of [-1,1])part("crate-band",x+a*w*.32,h*.52,z,.07,h+.025,d+.025,"metal");
   }
 }
 // One merged static batch for each existing material, apart from dynamic objects.
 const merged=[];
 for(const m of Object.values(materials)){const parts=staticParts.filter(b=>b.material===m);if(!parts.length)continue;
   for(const p of parts){p.parent=null;p.computeWorldMatrix(true);}const mesh=Mesh.MergeMeshes(parts,true,true,undefined,false,true);mesh.parent=root;mesh.material=m;mesh.isPickable=false;merged.push(mesh);
 }
  const broom=box("manual-broom-handle",-9,.86,-.36,.075,1.48,.075,"wood");broom.rotation.z=-.28;
 const bristles=box("manual-broom-bristles",-9.2,.15,-.36,.42,.16,.15,"straw");
 const cleaningCloth=box("manual-cleaning-cloth",-8.56,.95,-.70,.27,.13,.23,"cloth");
 const dusts=DETENTION_TYPES[0].steps.slice(1,5).map((a,i)=>box("manual-dust-"+i,a.x,.045,a.z,.40,.065,.32,"dust"));
 const books=Array.from({length:3},(_,i)=>box("detention-coded-book-"+i,-13.7+i*.45,.94,-.70,.32,.16,.42,i%2?"cloth":"wood"));
 const cleanMarks=[-9,-13.2,-16.6].map((x,i)=>box("detention-dirty-desktop-"+i,x,.91,6.45,.57,.022,.34,"dust"));
 const lostObjects=Array.from({length:3},(_,i)=>box("detention-lost-item-"+i,-17+i*.38,.95,6.45,.24,.18,.27,["metal","cloth","paper"][i]));
 const supplies=Array.from({length:3},(_,i)=>box("detention-supply-"+i,[-9,-13.2,-16.6][i],.97,6.45,.35,.24,.31,["paper","paper","metal"][i]));
 const marker=box("detention-task-marker",0,.035,0,1.06,.025,.90,"marker");marker.setEnabled(false);
 let key="",held=null,heldBroom=false,handBound=false;
 function refresh(record){
  const order=currentDetention(record)??record?.receipts?.at(-1),a=detentionTaskActor(record),k=order?order.offenseId+":"+order.status+":"+order.step:"none";
  if(k===key)return;key=k;
  const active=order?.status==="serving"||order?.status==="done",step=active?order.step:0,type=active?order.type:null;
  if(a){marker.position.x=a.x;marker.position.z=a.z;marker.setEnabled(true);}else marker.setEnabled(false);
  held=null;heldBroom=type==="sweep"&&step>0&&step<6;
  broom.setEnabled(true);bristles.setEnabled(true);
  broom.position.set(-9,.86,-.36);bristles.position.set(-9.2,.15,-.36);broom.rotation.z=-.28;
  cleaningCloth.position.set(-8.56,.95,-.70);cleaningCloth.setEnabled(true);
  if(type==="clean"&&step>0&&step<6)held=cleaningCloth;
  dusts.forEach((m,i)=>m.setEnabled(type!=="sweep"||step<=i+1));
  cleanMarks.forEach((m,i)=>m.setEnabled(type!=="clean"||step<=i+1));
  books.forEach((m,i)=>m.position.set(type==="books"&&step>=2*(i+1)?-19.4:-13.7+i*.45,type==="books"&&step>=2*(i+1)?1.36:.94,type==="books"&&step>=2*(i+1)?[.45,1.66,2.87][i]:-.70));
  lostObjects.forEach((m,i)=>m.position.set(type==="lost"&&step>=2*(i+1)?[-9,-13.2,-13.2][i]:-17+i*.38,.95,type==="lost"&&step>=2*(i+1)?[6.45,6.45,-.70][i]:6.45));
  supplies.forEach((m,i)=>m.position.set(type==="supplies"&&step>=2*(i+1)?-19.4:[-9,-13.2,-16.6][i],type==="supplies"&&step>=2*(i+1)?1.05:.97,type==="supplies"&&step>=2*(i+1)?[.45,1.66,2.87][i]:6.45));
  for(const m of [...books,...lostObjects,...supplies]){m.setEnabled(true);m.rotation.y=0;}
  if(["books","lost","supplies"].includes(type)&&step%2===1)held=({books,lost:lostObjects,supplies})[type][(step-1)/2];
 }
 // Carry the actual physical item at the authored hand anchor while walking.
 // A missing rig anchor hides it: never float it beside an unbound object.
 function updateHand(hand,yaw=0){
  const valid=hand&&Number.isFinite(hand.x)&&Number.isFinite(hand.y)&&Number.isFinite(hand.z);handBound=!!valid&&(!!held||heldBroom);
  if(held){held.setEnabled(!!valid);if(valid){held.position.set(hand.x,hand.y,hand.z);held.rotation.y=yaw;}}
  if(heldBroom){broom.setEnabled(!!valid);bristles.setEnabled(!!valid);if(valid){
    broom.position.set(hand.x,Math.max(.79,hand.y-.25),hand.z);broom.rotation.z=.05*Math.sin(yaw);
    bristles.position.set(hand.x,Math.max(.12,hand.y-.94),hand.z);bristles.rotation.y=yaw;
  }}
 }
 function dispose(){root.dispose(false,false);Object.values(materials).forEach(m=>m.dispose());}
 refresh(undefined);root.setEnabled(false);return {refresh,updateHand,dispose,setVisible:value=>root.setEnabled(value===true),status:()=>({meshes:root.getChildMeshes(false).length,materials:Object.keys(materials).length,lightCount:0,activeTarget:marker.isEnabled(),heldItem:heldBroom?"manual-broom":held?.name??null,handBound,heldPosition:handBound?(held??broom).position.asArray():null})};
}
