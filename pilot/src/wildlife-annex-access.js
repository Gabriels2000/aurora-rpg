import {annexes,annexById,annexBlocked,annexLocation,makeWildlifeAnnex} from "./wildlife-containment-annex.js";
import {WILDLIFE_GATES} from "./wildlife-annex-gates.js";
import {normalizeAcademicAccess} from "./academic-access.js";
import {academicArrivalComplete} from "./academic-sectors.js";
import {completedLessons} from "./lesson-engine.js";
const F=Object.freeze;
export const protectedGardenDistricts=F(annexes.map(a=>{
 const gate=WILDLIFE_GATES.find(g=>g.destination===a.id);
 const ret=F({...a.entry,id:a.id+"-return",label:"Retornar ao Mirante dos Jardins",message:"Retorno ao Mirante. A ponte deve ser atravessada novamente a pé."});
 const actors=F([ret]);
 return F({id:a.id,label:a.label,parent:"garden",orientation:"botany-orientation",gate,ret,spawn:F({x:ret.x,z:ret.z-.35}),returnSpawn:F({x:gate.x,z:gate.z+.35}),rooms:a.rooms,routes:F([]),actors,plan:F({...a.plan,anchors:F({...a.plan.anchors,[ret.id]:ret})})});
}));
export const protectedGardenDistrict=id=>protectedGardenDistricts.find(d=>d.id===id)??null;
export function protectedGardenAuthorized(id,story,wallet){
 const d=protectedGardenDistrict(id),state={...story,prepared:wallet?.cutsceneCompleted===true,cutsceneCompleted:wallet?.cutsceneCompleted===true};
 if(!d||!academicArrivalComplete(state))return false;
 const access=normalizeAcademicAccess(story?.academicAccess,state);
 if(!access.events.includes("orientation-first-year")||!access.events.includes("botany-orientation"))return false;
 const learned=new Set(completedLessons(story?.lessonProgress).map(l=>l.id));
 return learned.has(d.gate.required)&&(!d.gate.additional||learned.has(d.gate.additional)&&access.events.includes("defense-orientation"));
}
export function protectedGardenLockReason(id){return id==="dangerous-greenhouse"?"Área perigosa: conclua a segurança de Herbologia e os fundamentos de proteção de Defesa, além das orientações acadêmicas.":"Conclua a orientação de Botânica e a primeira aula de Criaturas Mágicas antes da visita.";}
export const protectedGardenBlocked=(id,x,z)=>annexBlocked(id,x,z,true);
export const protectedGardenLocation=annexLocation;
export function makeProtectedGardenDistrict(scene,id){
 const d=protectedGardenDistrict(id);if(!d)throw Error("Unknown protected garden");const m=makeWildlifeAnnex(scene,id,{authorized:true});
 let disposed=false;return {id,root:m.root,plan:d.plan,actors:d.actors,stats:m.stats,occluders:[],updateView(position,camera,now=performance.now()){m.animate(now*.001,position,globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true);},dispose(){if(disposed)return {};disposed=true;const n=m.root.getChildMeshes().length;m.dispose();return {disposedMeshes:n,disposedMaterials:3,disposedTextures:1};}};
}
