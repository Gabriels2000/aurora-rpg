// Deliberately unbound. The approved concept has no assigned identity in
// faculty.json. Do not introduce a 37th professor or convert Lysandra.
import {mountHybridProfessorRig} from "./lote8-hybrid-professor.js";
export const HYBRID_PROFESSOR_BINDING=null;
export function createHybridProfessorAdapter(scene,parent,{roster=[],reducedMotion=false}={}){
 // The binding must be a separately approved source-code decision. No save,
 // setting, roster name guess, or external argument can activate the model.
 const binding=HYBRID_PROFESSOR_BINDING;
 const person=binding&&roster.find(p=>p.id===binding&&p.kind==="teacher"&&!p.fixed);
 let rig=null,disposed=false;
 return {
  // Only filter the visual pool if the exact canonical actor gets the rig.
  render(actors,dt=0){
   if(disposed||!person)return actors;
   const actor=actors.find(a=>a.person.id===person.id);
   if(!actor){rig?.setVisible(false);return actors;}
   if(!rig)rig=mountHybridProfessorRig(scene,parent,{reducedMotion});
   rig.setVisible(true);rig.update({dt,x:actor.x,z:actor.z,yaw:actor.yaw,moving:actor.moving,gesture:actor.routine??"idle"});
   return actors.filter(a=>a.person.id!==person.id);
  },
  snapshot:()=>({binding:person?.id??null,active:!!rig?.root.isEnabled(),prototype:rig?.snapshot()??null}),
  dispose(){if(disposed)return;disposed=true;rig?.dispose();rig=null;}
 };
}
