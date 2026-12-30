import {Mesh,MeshBuilder,StandardMaterial,Color3,VertexBuffer} from "@babylonjs/core";

// Folding field desk for supervised lessons. While seated, the player's
// original collision capsule stays at the chair and movement is modal.
export function deskPose(p,teacher,blocked){
 const angle=Math.atan2(teacher.x-p.x,teacher.z-p.z);
 for(const offset of [0,.42,-.42,.8,-.8,1.15,-1.15]){
  const yaw=angle+offset,c=Math.cos(yaw),s=Math.sin(yaw);
  let clear=true;
  for(const side of [-.42,0,.42])for(const depth of [.32,.55,.81]){
   const x=p.x+side*c+depth*s,z=p.z-side*s+depth*c;
   if(blocked(x,z)||Math.hypot(x-teacher.x,z-teacher.z)<.34)clear=false;
  }
  if(clear)return {kind:"sit",x:p.x,y:p.y+.48,z:p.z,yaw,label:"Carteira de aula"};
 }
 return null;
}
export function classroomDesk(scene,pose){
 const parts=[],oak="#663e30",edge="#cb9b54",cloth="#19545a";
 function box(x,y,z,width,height,depth,color){
  const mesh=MeshBuilder.CreateBox("carteira",{width,height,depth},scene);
  mesh.position.set(x,y,z);
  const rgb=Color3.FromHexString(color),colors=[];
  for(let i=0;i<mesh.getTotalVertices();i++)colors.push(rgb.r,rgb.g,rgb.b,1);
  mesh.setVerticesData(VertexBuffer.ColorKind,colors);parts.push(mesh);
 }
 for(const s of [-1,1]){
  for(const z of [-.18,.18])box(s*.21,.22,z,.06,.44,.06,oak);
  box(s*.36,.37,.59,.07,.74,.31,oak);
  box(s*.36,.08,.59,.085,.075,.34,edge);
  box(s*.115,.812,.59,.223,.028,.30,"#eedcae");
  for(let n=0;n<4;n++)box(s*.115,.828,.50+.045*n,.15,.003,.009,"#72553d");
 }
 box(0,.44,0,.53,.08,.48,cloth);box(0,.67,-.235,.51,.41,.055,oak);
 box(0,.735,.59,.84,.09,.44,oak);box(0,.754,.81,.84,.017,.008,edge);
 box(0,.79,.59,.50,.02,.34,cloth);
 const desk=Mesh.MergeMeshes(parts,true,true);
 desk.name="Carteira de campo • caderno aberto";desk.isPickable=false;
 desk.position.set(pose.x,pose.y-.48,pose.z);desk.rotation.y=pose.yaw;
 desk.material=new StandardMaterial("Carvalho e linho",scene);
 desk.material.specularColor=Color3.Black();desk.material.maxSimultaneousLights=3;
 return ()=>desk.dispose(false,true);
}

export function nextMeeting(subject,day,block,clock){
 for(let offset=0;offset<=7;offset++){
  for(const index of [2,4,6]){
   if(!offset&&index<block)continue;
   const at=clock({actionDay:day+offset,actionBlockIndex:index});
   if(at.arrival||at.subject!==subject)continue;
   return !offset&&index===block?"Agora":(offset===0?"Hoje":offset===1?"Amanhã":"Dia "+(day+offset))+" · "+at.time;
  }
 }
 return "Consulte a agenda";
}
