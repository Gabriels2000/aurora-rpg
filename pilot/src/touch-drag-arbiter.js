// One pointer owner for locomotion; the scene's near-mode drag belongs only
// to the camera. Two canvas fingers remain a pinch until all are lifted.
export const JOYSTICK_DEAD_ZONE=.10;
export function floatingStick(origin,point,radius,deadZone=JOYSTICK_DEAD_ZONE){
 radius=Math.max(1,radius);
 let ox=origin.x,oy=origin.y,dx=point.x-ox,dy=point.y-oy,d=Math.hypot(dx,dy);
 if(d>radius){const excess=d-radius;ox+=dx/d*excess;oy+=dy/d*excess;dx=point.x-ox;dy=point.y-oy;d=radius;}
 const magnitude=Math.max(0,Math.min(1,(d/radius-deadZone)/(1-deadZone)));
 const k=d>0?magnitude/d:0;
 return {origin:{x:ox,y:oy},vector:{x:dx*k,y:dy*k}};
}
export function createCanvasDragArbiter(){
 const fingers=new Set();let owner=null,pinch=false;
 function down(id,{near=false,stick=false,blocked=false}={}){
  if(blocked||fingers.has(id))return {start:false,stop:false};
  fingers.add(id);
  if(fingers.size>1){const stop=owner!==null;owner=null;pinch=true;return {start:false,stop};}
  if(near||stick||pinch)return {start:false,stop:false};
  owner=id;return {start:true,stop:false};
 }
 function up(id){
  const stop=owner===id;
  fingers.delete(id);if(stop)owner=null;if(!fingers.size)pinch=false;
  return stop;
 }
 function cancelMovement(){const stop=owner!==null;owner=null;if(fingers.size)pinch=true;return stop;}
 function reset(){fingers.clear();owner=null;pinch=false;}
 return {down,up,cancelMovement,reset,get owner(){return owner;},get fingerCount(){return fingers.size;},get pinching(){return pinch;}};
}
