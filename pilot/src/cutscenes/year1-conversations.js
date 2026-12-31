// A short reaction shot inside the existing conversation. No second dialogue,
// input handler, unlock or save flag. The ordinary Continue action skips it.
import {Camera,Vector3} from "@babylonjs/core";
const ease=x=>x*x*(3-2*x);
const focus={
 discovery:{duration:3800,start:.3,end:.65,tilt:.16},
 visit:{duration:3200,start:.31,end:.54,tilt:.045},
 peer:{duration:4100,start:.63,end:.35,tilt:.085},
 teacher:{duration:4600,start:.32,end:.62,tilt:.13}
};
export function conversationShot({scene,camera,model,player,actor,kind,visible,now=()=>performance.now(),reduced=false}){
 const shot=focus[kind];
 if(!shot||!model||model.rotationQuaternion||!actor||!Number.isFinite(actor.x)||!Number.isFinite(actor.z))return null;
 const dx=actor.x-player.position.x,dz=actor.z-player.position.z;
 if(Math.hypot(dx,dz)>3||Math.hypot(dx,dz)<.35)return null;
 const start=now(),mode=camera.mode;
 const facing=Math.atan2(dx,dz)-player.rotation.y-model.rotation.y;
 const turn=Math.atan2(Math.sin(facing),Math.cos(facing));
 let before,after,disposed=false,previous;
 function restore(){
  if(!previous)return;
  const {angle,projection}=previous;
  previous=null;
  model.rotation.copyFrom(angle);
  Object.assign(camera,projection);
 }
 function skip(){
  if(disposed)return;
  disposed=true;
  scene.onBeforeRenderObservable.remove(before);
  scene.onAfterRenderObservable.remove(after);
  restore();
 }
 function frame(){
  restore();
  const t=(now()-start)/shot.duration;
  if(t>=1||t<0||mode!==camera.mode||!visible()||model.isDisposed()||model.rotationQuaternion)return skip();
  const weight=reduced?1:ease(Math.min(1,t*4,(1-t)*4));
  const blend=reduced?.5:ease(Math.min(1,Math.max(0,(t-.24)*1.9)));
  const share=shot.start+(shot.end-shot.start)*blend;
  const projection={};
  previous={angle:model.rotation.clone(),projection};
  if(!reduced){
   model.rotation.y+=turn*weight;
   const bow=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.3)*3)));
   model.rotation.x+=shot.tilt*bow;
   if(kind!=="teacher")model.rotation.z+=.04*weight*Math.sin(t*Math.PI*2);
  }
  // Optical framing only. Never move the camera through a wall or reset
  // a user's chosen angle. Keep the entire pair within the original frustum.
  const view=camera.getViewMatrix();
  const a=Vector3.TransformCoordinates(player.position.add(new Vector3(0,.96,0)),view);
  const b=Vector3.TransformCoordinates(new Vector3(actor.x,player.position.y+1.1,actor.z),view);
  if(mode===Camera.ORTHOGRAPHIC_CAMERA){
   const {orthoLeft:l,orthoRight:r,orthoTop:u,orthoBottom:d}=camera;
   if(!(r>l&&u>d))return;
   Object.assign(projection,{orthoLeft:l,orthoRight:r,orthoTop:u,orthoBottom:d});
   const x=a.x+(b.x-a.x)*share,y=a.y+(b.y-a.y)*share;
   const scale=Math.min(1,Math.max(.26,5/(u-d),(Math.abs(a.x-b.x)*1.5+2)/(r-l),(Math.abs(a.y-b.y)*1.5+3)/(u-d)));
   const crop=weight*(1-scale);
   const offset=(center,lo,hi)=>Math.min(hi,Math.max(lo,center));
   const cx=offset(x,l,r),cy=offset(y,d,u);
   camera.orthoLeft=l+(cx-l)*crop;camera.orthoRight=r+(cx-r)*crop;
   camera.orthoBottom=d+(cy-d)*crop;camera.orthoTop=u+(cy-u)*crop;
  }else{
   const m=camera.getProjectionMatrix().m;
   const fits=[a,b].every(v=>v.z>0&&(Math.abs(v.x)+.4)*m[0]<v.z*.8&&(Math.abs(v.y)+1)*m[5]<v.z*.8);
   if(fits){projection.fov=camera.fov;camera.fov*=1-.1*weight;}
  }
 }
 before=scene.onBeforeRenderObservable.add(frame);
 after=scene.onAfterRenderObservable.add(restore);
 return {skip,get active(){return !disposed;}};
}

export function encounterLine(choice){
 return ({
  thanks:"“Na próxima vez que alguém ficar para trás, vamos esperar juntos?” ",
  remember:"“Engraçado. Eu lembro até de onde você estava quando me disse aquilo.” ",
  practice:"“Na próxima tentativa, repare no instante em que sua mão começa a hesitar.” ",
  questions:"“Guarde uma pergunta na margem do caderno. É por ela que começaremos.” "
 })[choice]??"";
}
