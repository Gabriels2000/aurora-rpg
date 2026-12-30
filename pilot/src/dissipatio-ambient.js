import {createDissipatioDisplay,verifiedDissipatioSelection,DEFENSE_DISSIPATIO_GESTURE} from "./defense-dissipatio-foundation.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
export const DISSIPATIO_LIBRARY_SECTOR="academic-floor-6",DISSIPATIO_LIBRARY_ACTOR="dissipatio-library-echoes";
export const DISSIPATIO_LIBRARY_PATTERN=Object.freeze({id:"dissipatio-library-solo",action:"apply",labels:Object.freeze(["A","B","C","D","E","F"]),points:DEFENSE_DISSIPATIO_GESTURE,waypoints:DEFENSE_DISSIPATIO_GESTURE,guide:false,heading:"Dissipatio Minor · Biblioteca"});
export const dissipatioLibraryEligible=f=>f?.registered===true&&f?.dissipatioDone===true&&f?.accessEvents?.includes("orientation-first-year")===true;
export const validDissipatioLibrary=r=>r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&r.done===true;
export const dissipatioLibraryCoherent=(r,f)=>validDissipatioLibrary(r)&&(r===undefined||dissipatioLibraryEligible(f));
export const dissipatioLibraryNote=r=>r?.done?{title:"Ecos na Biblioteca",place:"Biblioteca Central",detail:"Dissipatio Minor aplicado ao suporte de leitura autorizado. Ecos removidos; marcas protegidas e acervo preservados."}:null;
export function dissipatioLibraryLayout(plan,blocked){
 if(plan?.id!==DISSIPATIO_LIBRARY_SECTOR||typeof blocked!=="function")return null;
 const room=plan.rooms.find(r=>r.id==="biblioteca_central"&&!r.locked);
 if(!room)return null;
 const benches=plan.props.filter(b=>b.kind==="reading"&&b.x>room.minX&&b.x<room.maxX&&b.z>room.minZ&&b.z<room.maxZ).sort((a,b)=>b.z-a.z||a.x-b.x);
 for(const b of benches){
  const x=b.x+b.w*.27,z=b.z+b.d*.5+.73,actor={id:DISSIPATIO_LIBRARY_ACTOR,kind:"dissipatio-library",label:"Suporte de leitura · ecos místicos",x,z,radius:.90,room:DISSIPATIO_LIBRARY_SECTOR};
  if(!blocked(x,z))return {actor,target:{x,y:b.h+.025,z:b.z+.04}};
 }
 return null;
}
export function dissipatioLibraryAction(record,facts,{layout,position,room,actorId,blocked,type="interact",selectionReceipt,points}={}){
 const no={changed:false,record},fail=message=>({...no,handled:true,ok:false,message});
 if(actorId!==DISSIPATIO_LIBRARY_ACTOR||!layout||room!==DISSIPATIO_LIBRARY_SECTOR)return {...no,handled:false};
 if(!dissipatioLibraryCoherent(record,facts)||!dissipatioLibraryEligible(facts))return fail("Aprenda e demonstre Dissipatio Minor na décima aula de Defesa antes de aplicar neste suporte autorizado.");
 const a=layout.actor;if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.2||typeof blocked!=="function"||blocked(position.x,position.z)||Math.hypot(position.x-a.x,position.z-a.z)>a.radius)return fail("Aproxime-se fisicamente do suporte.");
 for(let n=1;n<=10;n++){const t=n/10;if(blocked(position.x+(a.x-position.x)*t,position.z+(a.z-position.z)*t))return fail("A bancada está obstruída.");}
 if(record?.done)return {...no,handled:true,ok:true,message:"Os ecos já foram dissipados; o registro e as marcas protegidas permanecem."};
 if(type==="interact")return {...no,handled:true,ok:true,challengeRequired:true,pattern:DISSIPATIO_LIBRARY_PATTERN,message:"Apenas os ecos autorizados correspondem à referência. Selecione-os e trace Dissipatio Minor."};
 if(type!=="apply"||!verifiedDissipatioSelection(selectionReceipt))return fail("A seleção autorizada não foi comprovada.");
 const result=evaluateLessonGesture(DISSIPATIO_LIBRARY_PATTERN,points);if(!result.ok)return fail(result.reason);
 return {handled:true,ok:true,changed:true,record:{version:1,done:true},receipt:selectionReceipt,message:"Dissipatio Minor: ecos autorizados removidos, marcas e acervo preservados."};
}
export function mountDissipatioLibrary(scene,parent,layout,record){
 if(!layout)return null;
 const world=createDissipatioDisplay(scene,parent);world.root.position.set(layout.target.x,layout.target.y,layout.target.z);world.restoreCleared(record?.done===true);
 return {actor:layout.actor,layout,refresh:r=>world.restoreCleared(r?.done===true),animate:(receipt,now)=>world.begin(receipt,now),update:now=>world.update(now),status:()=>world.status(),dispose:()=>world.dispose()};
}
