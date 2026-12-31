import {Mesh,MeshBuilder,StandardMaterial,Color3,VertexBuffer} from "@babylonjs/core";

// The scheduled demonstration mark fixes the station in room coordinates.
// Sitting changes the rig only. The collision capsule stays at the approach.
export function deskPose(p,teacher,blocked,{mark,inside,chairs=[],people=[]}={}){
 if(!mark||!inside||Math.hypot(mark.x-teacher.x,mark.z-teacher.z)>1.4)return null;
 const free=(x,z)=>inside(x,z)&&!blocked(x,z)&&!people.some(a=>Math.hypot(x-a.x,z-a.z)<.38);
 const accessible=({x,z})=>{
   if(Math.hypot(x-p.x,z-p.z)>.91)return false;
   for(let i=0;i<8;i++)if(!free(p.x+(x-p.x)*i/8,p.z+(z-p.z)*i/8))return false;
   return true;
 };
 for(const chair of chairs){
   const dx=teacher.x-chair.x,dz=teacher.z-chair.z,d=Math.hypot(dx,dz);
   if(d<1||d>4||!inside(chair.x,chair.z)||!accessible(chair))continue;
   if(people.some(a=>Math.hypot(chair.x-a.x,chair.z-a.z)<.55))continue;
   if(dx*Math.sin(chair.yaw)+dz*Math.cos(chair.yaw)>.8*d)return {...chair,existing:true};
 }
 // Two reserved positions relative to the teaching mark, never to the student.
 for(const side of [1,-1]){
   const x=mark.x,z=mark.z+side*.8;
   if(!accessible({x,z})||Math.hypot(x-teacher.x,z-teacher.z)<1.2)continue;
   const yaw=Math.atan2(teacher.x-x,teacher.z-z),c=Math.cos(yaw),s=Math.sin(yaw);
   let clear=true;
   for(let i=-4;i<=4;i++)for(let j=-3;j<=8;j++){
     const px=x+i*.11*c+j*.105*s,pz=z-i*.11*s+j*.105*c;
     if(!free(px,pz)||Math.hypot(px-teacher.x,pz-teacher.z)<.38)clear=false;
   }
   if(clear)return {kind:"sit",x,y:p.y+.48,z,yaw,label:"Carteira de aula"};
 }
 return null;
}
export function classroomDesk(scene,pose){
 if(pose.existing)return ()=>{};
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
