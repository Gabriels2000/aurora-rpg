// Original Aurora. The lectern stool belongs to the room and never follows the player.
export function sitAtAtelier(plan,player,teacher,rig){
 const seat=plan?.props.find(f=>f.kind==="atelier-stool");
 if(!seat||!rig||rig.active||teacher?.roomId!=="atelie_de_runas_e_artes")return null;
 const dx=teacher.x-seat.x,dz=teacher.z-seat.z;
 const px=player.position.x-seat.x,pz=player.position.z-seat.z;
 if(!(Math.hypot(px,pz)<=1.02&&Math.hypot(dx,dz)>=.9&&Math.hypot(dx,dz)<1.85&&px*dx+pz*dz>0))return null;
 if(!rig.begin({kind:"sit",label:"Banco do Ateliê",x:seat.x,z:seat.z,y:seat.h,yaw:Math.atan2(dx,dz)}))return null;
 const owned=rig.active;
 return ()=>{if(rig.active===owned)rig.end();};
}
