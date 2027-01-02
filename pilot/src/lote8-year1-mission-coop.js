import {CLUB_COOP_ROUTE,CLUB_REFERENCE_STATION,CLUB_COOP_ACTORS,CLUB_COOP_INITIAL,CLUB_COOP_TARGET} from "./club-coop-layout.js";
import {researchCoherent} from "./research-engine.js";
import {createStudentRoster} from "./school-population.js";
export const COOP_MISSION="y1_ch04_classmate";
const peers=new Map(createStudentRoster().filter(p=>p.year===1&&!p.fixed).map(p=>[p.id,p.name]));
const phases=["accepted","a-verified","b-verified","completed"];
const plain=o=>o&&typeof o==="object"&&!Array.isArray(o);
export function coopEligible(p,facts){
 return facts?.registered===true&&facts.clarusDone===true&&p?.guardian?.reported===true&&p?.research?.authorized===true&&p.research.runes?.includes("lun")===true&&researchCoherent(p.research,true,facts);
}
export function validCoop(r){
 if(r===undefined)return true;
 if(!plain(r)||Object.keys(r).length!==(r.stage==="completed"?6:5)||r.version!==1||!["peer","solo"].includes(r.mode)||!(r.mode==="peer"?peers.has(r.partner):r.partner===null)||!phases.includes(r.stage)||!Array.isArray(r.angles)||r.angles.length!==2||r.angles.some(a=>!Number.isInteger(a)||a<0||a>3))return false;
 if(r.stage==="completed"&&(!plain(r.completedAt)||Object.keys(r.completedAt).length!==2||!Number.isSafeInteger(r.completedAt.day)||r.completedAt.day<2||!Number.isInteger(r.completedAt.block)||r.completedAt.block<0||r.completedAt.block>12)||r.stage!=="completed"&&r.completedAt!==undefined)return false;
 if(r.stage!=="accepted"&&r.angles[0]!==CLUB_COOP_TARGET[0])return false;
 return !["b-verified","completed"].includes(r.stage)||r.angles[1]===CLUB_COOP_TARGET[1];
}
export function coopCoherent(r,p,facts){return validCoop(r)&&(r===undefined||coopEligible(p,facts)&&(r.mode==="solo"||p.contacts?.met?.includes(r.partner)===true)&&(!r.completedAt||r.completedAt.day<facts.actionDay||r.completedAt.day===facts.actionDay&&r.completedAt.block<=facts.actionBlockIndex));}
export function salvageCoop(r,p,facts){return r&&coopCoherent(r,p,facts)?{...r,angles:[...r.angles],...(r.completedAt?{completedAt:{...r.completedAt}}:{})}:undefined;}
export const coopDone=r=>validCoop(r)&&r?.stage==="completed";
export function coopNote(r){return coopDone(r)?{title:"Uma ajuda de confiança",place:"Galeria de Clubes",detail:r.mode==="peer"?peers.get(r.partner)+" sustentou a referência enquanto as duas placas foram alinhadas. Correspondência conferida e cooperação registrada uma vez.":"As duas placas foram alinhadas com a referência indicada pela professora, em estudo individual. Nenhum vínculo foi atribuído."}:null;}
// Derive the single additional memory from the mission proof rather than
// introducing a second mutable relationship balance. Old memory ledger intact.
export function coopRelationship(contact,r){
 if(!contact?.relationship||!coopDone(r)||r.mode!=="peer"||contact.id!==r.partner)return contact;
 const old=contact.relationship;if(old.memories.some(m=>m.episode==="club-cooperation"))return contact;const points=Math.min(100,old.points+20);
 return {...contact,relationship:{...old,points,tier:points>=80?"confiança":points>=50?"amizade":points>=20?"conhecido":"contato",memories:[...old.memories,{episode:"club-cooperation",choice:"verified",day:r.completedAt.day,block:r.completedAt.block,label:"Trabalhamos juntos na bancada de clubes."}]}};
}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
function line(a,b,blocked,max,body=0){
 if(!Number.isFinite(a?.x)||!Number.isFinite(a?.z)||!Number.isFinite(a?.y)||Math.abs(a.y)>.3||!Number.isFinite(b?.x)||!Number.isFinite(b?.z)||blocked(a.x,a.z))return false;
 const d=dist(a,b);if(d>max)return false;const n=Math.max(1,Math.ceil(Math.max(0,d-body)/.12));for(let i=0;i<=n;i++){const t=d>0?i/n*Math.max(0,d-body)/d:0;if(blocked(a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)))return false;}return true;
}
export function coopPeerAtStation(actor){
 return actor?.kind==="student"&&actor.year===1&&peers.has(actor.personId)&&actor.id==="school-citizen-"+actor.personId&&actor.routeId===CLUB_COOP_ROUTE&&["read","converse"].includes(actor.routine)&&Number.isFinite(actor.x)&&Number.isFinite(actor.z)&&dist(actor,CLUB_REFERENCE_STATION)<=3.0;
}
export function coopAction(r,p,facts,a,blocked){
 const unchanged={handled:false,changed:false,record:r};
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 const allowed=coopEligible(p,facts);
 if(!coopCoherent(r,p,facts)||!allowed)return unchanged;
 if(coopDone(r))return reply("A correspondência das placas já foi registrada. Nenhum novo vínculo ou recompensa é concedido.");
 const actor=a?.actor,pos=a?.position,type=a?.type;
 if(actor?.id==="elowen"&&a.room==="court"&&line(pos,actor,blocked,actor.radius,1.30)){
  if(type!=="solo")return unchanged;
  return reply("Mestra Elowen • Use as placas de referência na bancada de clubes. O estudo individual é válido; não conta como ajuda de colega.",{changed:true,record:{version:1,mode:"solo",partner:null,stage:"accepted",angles:[...CLUB_COOP_INITIAL]}});
 }
 if(a?.room!=="hall")return unchanged;
 if(type==="accept"){
   if(!coopPeerAtStation(actor)||!p.contacts?.met?.includes(actor.personId)||!line(pos,actor,blocked,actor.radius))return unchanged;
   if(r?.mode==="peer"&&r.partner===actor.personId)return reply("Podemos retomar a prática. Confira a referência no meu caderno e na bancada.");
   return reply(actor.label+" • Eu consigo sustentar a referência enquanto você confere o símbolo. Vamos tentar juntos? Aproxime-se da primeira placa.",{changed:true,record:{version:1,mode:"peer",partner:actor.personId,stage:"accepted",angles:[...CLUB_COOP_INITIAL]}});
 }
 const target=CLUB_COOP_ACTORS.find(x=>x.id===actor?.id);
 if(!target||!line(pos,target,blocked,target.radius))return unchanged;
 if(!r)return reply("Encontre um colega de primeiro ano estudando aqui na Galeria de Clubes e convide-o, ou peça a Mestra Elowen uma prática individual.");
 if(r.mode==="peer"&&(!coopPeerAtStation(a.peer)||a.peer.personId!==r.partner||!line(pos,a.peer,blocked,6.2))){
   return reply("Seu colega não está junto à bancada agora. Retome quando ele estiver disponível, ou convide outro colega para recomeçar; Elowen também pode autorizar estudo individual.");
 }
 if(target.plate===undefined){
   if(r.stage!=="b-verified")return reply("Compare as placas físicas Ael e Lun com as referências antes de concluir.");
   if(type==="verify")return reply((r.mode==="peer"?peers.get(r.partner)+" • Obrigado por explicar o que estava fazendo. ":"Mestra Elowen • A referência permitiu concluir o estudo individual. ")+"A correspondência foi registrada.",{changed:true,completed:true,record:{...r,stage:"completed",completedAt:{day:facts.actionDay,block:facts.actionBlockIndex}}});
   return reply("As duas placas estão alinhadas. Confira a correspondência final com "+(r.mode==="peer"?"seu colega.":"a referência indicada."),{verify:true});
 }
 const i=target.plate;
 if(i===1&&r.stage==="accepted")return reply("Alinhe e confira a placa Ael antes de passar para Lun.");
 if(i===0&&r.stage!=="accepted"||i===1&&r.stage==="b-verified")return reply("Esta placa já está conferida; continue no próximo ponto de estudo.");
 if(type==="interact")return reply("Compare a orientação do símbolo com sua referência física. Gire esta placa e confira sem atribuir novo significado à runa.",{controls:true,angle:r.angles[i],plate:i});
 if(a.busy)return reply("Observe a placa terminar o movimento antes de continuar.",{controls:true,angle:r.angles[i],plate:i});
 if(type==="rotate"){
  const angles=[...r.angles];angles[i]=(angles[i]+1)%4;
  return reply("Placa girada. Compare a orientação com a referência.",{changed:true,record:{...r,angles},controls:true,angle:angles[i],plate:i,rotate:true});
 }
 if(type==="check"){
  if(r.angles[i]!==CLUB_COOP_TARGET[i]){const angles=[...r.angles];angles[i]=CLUB_COOP_INITIAL[i];return reply("Ainda não coincide. A placa de treino voltou à posição inicial; tente outra vez.",{changed:angles[i]!==r.angles[i],record:{...r,angles},controls:true,angle:angles[i],plate:i,rotate:true});}
  return reply((i===0?"Ael conferida. Caminhe até a placa Lun.":"Lun conferida. Volte às referências para concluir."),{changed:true,record:{...r,stage:i===0?"a-verified":"b-verified"}});
 }
 return unchanged;
}
