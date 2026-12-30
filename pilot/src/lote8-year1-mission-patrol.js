// Optional C03.4. A circulation briefing and pre-request, NOT night research
// authorization. The sole night authority remains researchAction/Elowen.
import {researchCoherent} from "./research-engine.js";
export const PATROL_MISSION="y1_ch03_patrol";
export const PATROL_BOARD="patrol-circulation-board";
export const PATROL_WAIT="mural";
export const PATROL_MENTOR="elowen";
export const PATROL_SECTOR="academic-floor-2";
export const PATROL_RULES="Depois do horário, nem todo corredor está livre. A pesquisa autorizada é no pátio, às 21h internas, com Mestra Elowen. Na preparação diurna, confirme o ponto de espera junto ao mural e entregue o pedido à professora; no horário da pesquisa, aguarde a confirmação dela antes de aplicar Clarus. As portas restritas continuam fechadas.";
const stages=Object.freeze(["board","plan","wait-location","request-reviewed"]);
const answers=Object.freeze({hour:"21",route:"court-supervised"});
const plain=o=>o&&typeof o==="object"&&!Array.isArray(o);
const correct=a=>plain(a)&&Object.keys(a).length===2&&a.hour===answers.hour&&a.route===answers.route;
export function patrolEligible(p,facts){
 return facts?.registered===true&&facts.accessEvents?.includes("orientation-first-year")===true&&p?.guardian?.reported===true&&p?.research?.authorized===true&&researchCoherent(p.research,true,facts);
}
export function validPatrol(r){
 if(r===undefined)return true;
 return plain(r)&&r.version===1&&Array.isArray(r.events)&&r.events.length>=1&&r.events.length<=stages.length&&r.events.every((x,i)=>x===stages[i])&&Object.keys(r).length===(r.events.length>1?3:2)&&(r.events.length===1?!Object.hasOwn(r,"plan"):correct(r.plan));
}
export function patrolCoherent(r,p,facts){return validPatrol(r)&&(r===undefined||patrolEligible(p,facts));}
export function salvagePatrol(r,p,facts){return r&&patrolCoherent(r,p,facts)?{...r,events:[...r.events],...(r.plan?{plan:{...r.plan}}:{})}:undefined;}
export const patrolDone=r=>validPatrol(r)&&r?.events.length===stages.length;
export function patrolNote(r){return patrolDone(r)?{title:"As regras da ronda · ciência registrada",place:"Orientação Acadêmica / Pátio",detail:"Consulta do quadro, percurso diurno até o ponto de espera e pedido revisto por Elowen. A autorização de pesquisa existente não permite entrada livre à noite. A observação às 21h depende da confirmação canônica da professora; nenhuma porta ou horário foi liberado por esta atividade."}:null;}
// Locate the actual board prop at the rear of the extant Orientation room.
export function patrolBoardActor(plan,blocked){
 if(plan?.id!==PATROL_SECTOR||!plan.accessible)return null;
 const room=plan.rooms.find(r=>r.id==="orientacao_academica"&&!r.locked);if(!room)return null;
 const p=plan.props.find(p=>p.kind==="board"&&p.x>room.minX&&p.x<room.maxX&&p.z>room.minZ&&p.z<room.maxZ);if(!p)return null;
 const x=p.x,z=p.z+.83;
 if(blocked(x,z))return null;
 return {id:PATROL_BOARD,label:"Quadro de circulação noturna",kind:"patrol-board",roomId:room.id,x,z,radius:.95,approach:true};
}
function nearby(position,a,blocked,bodyRadius=0){
 if(!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||!Number.isFinite(position?.y)||Math.abs(position.y)>.3||!Number.isFinite(a?.x)||!Number.isFinite(a?.z)||!Number.isFinite(a.radius))return false;
 const d=Math.hypot(a.x-position.x,a.z-position.z);if(d>a.radius||blocked(position.x,position.z))return false;
 // The physical mentor has her own body collider: line-check to its boundary.
 const travel=Math.max(0,d-bodyRadius),n=Math.max(1,Math.ceil(travel/.1));
 for(let i=0;i<=n;i++){const t=d>0?i/n*travel/d:0;if(blocked(position.x+(a.x-position.x)*t,position.z+(a.z-position.z)*t))return false;}
 return true;
}
export function patrolAction(r,p,facts,action,blocked){
 const unchanged={handled:false,changed:false,record:r},a=action?.actor;
 if(!a||action.room!==(a.id===PATROL_BOARD?PATROL_SECTOR:"court")||![PATROL_BOARD,PATROL_WAIT,PATROL_MENTOR].includes(a.id)||!nearby(action.position,a,blocked,a.id===PATROL_MENTOR?1.30:0))return unchanged;
 if(a.id===PATROL_BOARD&&(a.kind!=="patrol-board"||a.roomId!=="orientacao_academica"))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!patrolEligible(p,facts))return reply("Conclua a Orientação Acadêmica e obtenha de Elowen a autorização legítima de pesquisa antes de preparar o pedido.");
 if(!patrolCoherent(r,p,facts))return unchanged;
 if(patrolDone(r))return reply("Ciência da ronda registrada. A autorização específica continua dependendo de Elowen e da investigação principal.");
 const n=r?.events.length??0;
 const append=(message,extra={})=>reply(message,{changed:true,record:{version:1,events:stages.slice(0,n+1),...(n>=1?{plan:{...answers}}:{})},...extra});
 if(a.id===PATROL_BOARD){
  if(action.type==="interact"&&n===0)return append(PATROL_RULES,{form:true});
  if(action.type==="interact"&&n===1)return reply(PATROL_RULES,{form:true});
  if(action.type==="submit"&&n===1){
   if(!correct(action.plan))return reply("O pedido não coincide com o aviso. Revise o horário interno e o percurso; acesso acadêmico não é autorização noturna.",{form:true,values:action.plan});
   return append("Plano de circulação conferido. Agora percorra os corredores e a saída legítima do castelo até o mural do pátio; identifique o local onde aguardará a professora.");
  }
  return reply("Plano conferido. O ponto de espera deve ser identificado presencialmente no pátio.");
 }
 if(a.id===PATROL_WAIT){
  if(n<2)return reply("Consulte primeiro o quadro da Orientação Acadêmica e confira o plano.");
  if(n===2&&action.type==="interact")return append("Ponto de espera conferido junto ao mural. Encontre Mestra Elowen no pátio e apresente o pedido. Isso não autoriza circular à noite.");
  return reply("Ponto de espera já conferido. Apresente o pedido a Elowen.");
 }
 if(n<3)return reply("Antes de solicitar revisão, confira o quadro e demonstre presencialmente o ponto de espera.");
 if(action.type==="request"&&n===3)return append("Mestra Elowen • Sua autorização de pesquisa já está registrada, e você demonstrou conhecer as regras de circulação. Volte quando eu confirmar a observação às 21h internas. A ronda não concede acesso universal.",{completed:true});
 return reply("Mestra Elowen • Posso revisar seu pedido de observação, sem alterar a autorização principal.",{request:true});
}
