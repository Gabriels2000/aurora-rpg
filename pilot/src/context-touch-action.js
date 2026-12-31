// Commit a contextual touch exactly once, on actual primary pointer release.
// Some mobile browsers/emulators drop the synthesized compatibility click
// after joystick release or resize. Mouse, keyboard and legacy click stay
// native. A changed actor, drag, cancel or modal never commits a stale action.
export function bindContextTouchAction(button,{token,activate,clock=()=>performance.now()}){
 let pressed=null,suppress=null;
 const touch=e=>e.pointerType==="touch"||e.pointerType==="pen";
 const within=(a,e)=>Math.hypot(e.clientX-a.x,e.clientY-a.y)<=14;
 const down=e=>{
  if(!touch(e)){if(e.pointerType==="mouse")suppress=null;return;}
  if(e.isPrimary===false||e.button!==0||button.disabled)return;
  const key=token();if(key==null)return;
  pressed={id:e.pointerId,key,x:e.clientX,y:e.clientY,valid:true};
 };
 const move=e=>{if(pressed?.id===e.pointerId&&!within(pressed,e))pressed.valid=false;};
 const finish=e=>{
  if(!touch(e)||pressed?.id!==e.pointerId)return;
  const p=pressed;pressed=null;
  suppress={at:clock(),x:e.clientX,y:e.clientY};
  e.preventDefault();
  if(e.type!=="pointerup"||!p.valid||!within(p,e)||button.disabled||token()!==p.key)return;
  const r=button.getBoundingClientRect();
  if(r.width<=0||r.height<=0||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  activate();
 };
 const click=e=>{
  // Compatibility click has either the touching pointer type or the same
  // non-keyboard location. A real mouse pointerdown clears suppression.
  if(suppress&&clock()-suppress.at<850&&(touch(e)||e.detail>0&&within(suppress,e))){
   suppress=null;e.preventDefault();return;
  }
  if(!button.disabled&&token()!=null)activate();
 };
 const clear=()=>{pressed=null;suppress=null;};
 const bindings=[["pointerdown",down],["pointermove",move],["pointerup",finish],["pointercancel",finish],["lostpointercapture",finish],["click",click]];
 for(const [type,handler] of bindings)button.addEventListener(type,handler);
 return {clear,dispose(){clear();for(const [type,handler] of bindings)button.removeEventListener(type,handler);}};
}
