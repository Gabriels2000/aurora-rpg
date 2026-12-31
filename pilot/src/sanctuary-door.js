// Two actual local hinged leaves. The sector boundary remains closed until a
// validated interaction and the game transition completes.
import {TransformNode} from '@babylonjs/core';
import {layer} from './scales/kit.js';
export function mountSanctuaryDoor(scene,parent,material,{reducedMotion=false}={}){
 const root=new TransformNode('Nascentes · portal articulado',scene);root.parent=parent;root.position.set(0,0,-56.4);
 const pivots=[-1,1].map(side=>{const pivot=new TransformNode('Nascentes · folha '+side,scene);pivot.parent=root;pivot.position.x=side*1.20;const a=layer(scene,pivot,'Nascentes · folha esculpida',material);a.box(-side*.6,1.15,0,1.19,2.30,.18,'a9845e');for(const y of [.60,1.61]){a.box(-side*.6,y,.105,.98,.86,.05,'574532');a.box(-side*.6,y,.145,.81,.70,.038,'987353');a.box(-side*.6,y,.177,.18,.18,.035,'d3aa61',0,Math.PI/4);}a.ring(-side*1.03,1.1,.16,.27,.045,'d4b074',10,Math.PI/2);a.finish();return {side,pivot};});
 let began=null,done=null;
 function close(){began=null;done=null;for(const {pivot} of pivots)pivot.rotation.y=0;}
 function open(now,onOpen){if(began!==null)return false;began=reducedMotion?now-540:now;done=onOpen;return true;}
 function update(now){if(began===null)return false;const t=Math.min(1,Math.max(0,(now-began)/540)),f=t*t*(3-2*t);for(const {side,pivot} of pivots)pivot.rotation.y=-side*1.48*f;if(t===1&&done){const cb=done;done=null;cb();}return t===1;}
 return {root,open,update,close,status:()=>({open:began!==null,rotation:pivots.map(p=>p.pivot.rotation.y)}),dispose(){close();root.dispose(false,false);}};
}
