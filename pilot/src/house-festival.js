// A small optional social meeting during the canonical Festival das Casas
// calendar week. This does not implement the festival's future ceremonies,
// competitions or awards, nor add lessons, missions, magic or XP.
export const HOUSE_FESTIVAL_SECTOR="academic-floor-2";
export const HOUSE_FESTIVAL_ROOM="grande_salao_e_refeitorio";
const freeze=Object.freeze;
export const HOUSE_FESTIVAL_PEERS=freeze([
 freeze({id:"student-y1-aurora-02",name:"Dorela Ferraluz",house:"Aurora",x:-9.4,z:-53.3,prompt:"A colega de Aurora está organizando uma mesa de apresentação. Uma aluna de outra casa quer participar. Como você responde?",shared:"Propor um convite às outras casas e dividir o espaço",rival:"Reservar a mesa apenas à sua própria turma",good:"Dorela concordou com a proposta de incluir todos. Obrigada por pensar nas outras casas.",bad:"A colega ficou desconfortável com a exclusão. Queremos que a escola inteira participe."}),
 freeze({id:"student-cassian",name:"Cassian Alvar",house:"Brumafria",x:-1.9,z:-59.1,prompt:"Cassian discorda de sua equipe sobre a disposição dos estandartes. Como vocês decidem?",shared:"Ouvir a proposta de Cassian e fazer um acordo",rival:"Interromper a proposta e insistir em vencer a discussão",good:"Cassian aceitou o acordo. Mesmo discordando, podemos trabalhar juntos.",bad:"Cassian se lembra de ter sido interrompido. A conversa ficou tensa."}),
 freeze({id:"student-lyra",name:"Lyra Monteverde",house:"Raizalta",x:5.1,z:-65.0,prompt:"Lyra encontrou um espaço apertado na mesa de exposição. O que você propõe?",shared:"Propor com Lyra uma disposição que deixe passagem livre",rival:"Ignorar o problema porque o espaço não é da sua casa",good:"Lyra agradeceu a colaboração e gostou da proposta de liberar a circulação.",bad:"Lyra ficou decepcionada por precisar resolver o problema sozinha."})
]);
const peers=new Map(HOUSE_FESTIVAL_PEERS.map(p=>[p.id,p])),houses=new Set(["Aurora","Brumafria","Raizalta"]);
export const festivalWeek=day=>Number.isSafeInteger(day)&&day>=2?Math.floor((day-2)/7)+1:null;
export const festivalWindow=clock=>clock?.registered===true&&festivalWeek(clock.day??clock.actionDay)===8&&[5,10].includes(clock.block??clock.actionBlockIndex);
export function festivalRoutes(plan,blocked){
 if(plan?.id!==HOUSE_FESTIVAL_SECTOR||!plan.accessible||!plan.rooms.some(r=>r.id===HOUSE_FESTIVAL_ROOM&&!r.locked)||typeof blocked!=="function")return [];
 return HOUSE_FESTIVAL_PEERS.flatMap(p=>{
  const points=[[p.x,p.z],[p.x+.35,p.z],[p.x+.35,p.z+.35],[p.x,p.z+.35]];
  return points.every(([x,z])=>!blocked(x,z))?[{id:"f2-festival-"+p.id,festivalParticipant:true,preferredId:p.id,role:"student",area:"banquet",roomId:HOUSE_FESTIVAL_ROOM,behavior:"converse",pair:"festival-houses",speed:.7,phase:0,waypoints:points,idle:{x:p.x,z:p.z,yaw:0}}]:[];
 });
}
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const after=(a,b)=>a.day>b.day||a.day===b.day&&a.block>b.block;
export function validFestival(r){
 if(r===undefined)return true;
 return !!exact(r,["version","entries"])&&r.version===1&&Array.isArray(r.entries)&&r.entries.length>=1&&r.entries.length<=HOUSE_FESTIVAL_PEERS.length&&new Set(r.entries.map(e=>e?.personId)).size===r.entries.length&&r.entries.every((e,i)=>exact(e,["personId","choice","day","block"])&&peers.has(e.personId)&&["cooperate","rivalry"].includes(e.choice)&&festivalWeek(e.day)===8&&[5,10].includes(e.block)&&(!i||!after(r.entries[i-1],e)));
}
export function festivalCoherent(r,facts,contacts){
 return validFestival(r)&&(r===undefined||facts?.registered===true&&houses.has(facts?.selectedHouse)&&Number.isSafeInteger(facts.actionDay)&&Number.isInteger(facts.actionBlockIndex)&&facts.actionBlockIndex>=0&&facts.actionBlockIndex<=12&&r.entries.every(e=>contacts?.met?.includes(e.personId)&&!after(e,{day:facts.actionDay,block:facts.actionBlockIndex})));
}
export const cloneFestival=r=>r?{version:1,entries:r.entries.map(e=>({...e}))}:undefined;
function inReach(actor,position,blocked){
 if(!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||!Number.isFinite(position?.y)||Math.abs(position.y)>.3||typeof blocked!=="function"||blocked(position.x,position.z)||!Number.isFinite(actor?.x)||!Number.isFinite(actor?.z)||!Number.isFinite(actor?.radius))return false;
 const dx=actor.x-position.x,dz=actor.z-position.z,d=Math.hypot(dx,dz);
 if(d>Math.min(1.55,actor.radius))return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++)if(blocked(position.x+dx*i/n,position.z+dz*i/n))return false;
 return true;
}
export function festivalMemory(r,personId){
 if(!validFestival(r))return null;const entry=r?.entries.find(e=>e.personId===personId),p=entry&&peers.get(entry.personId);
 return entry?{entry:{...entry},label:entry.choice==="cooperate"?p.shared:p.rival,reply:entry.choice==="cooperate"?p.good:p.bad}:null;
}
export function festivalOffer(r,facts,contacts,{actor,room,position,blocked}={}){
 if(!festivalCoherent(r,facts,contacts)||!festivalWindow(facts)||room!==HOUSE_FESTIVAL_SECTOR||actor?.kind!=="student"||actor.id!=="school-citizen-"+actor.personId||actor.roomId!==HOUSE_FESTIVAL_ROOM||actor.routeId!=="f2-festival-"+actor.personId||!peers.has(actor.personId)||!contacts?.met?.includes(actor.personId)||!inReach(actor,position,blocked))return null;
 const p=peers.get(actor.personId),memory=festivalMemory(r,p.id);
 if(memory)return {personId:p.id,memory:memory.reply,choices:[]};
 return {personId:p.id,prompt:p.prompt,choices:[{id:"cooperate",label:p.shared},{id:"rivalry",label:p.rival},{id:"later",label:"Deixar para depois"}]};
}
export function festivalAction(r,facts,contacts,context){
 const unchanged={changed:false,record:r},offer=festivalOffer(r,facts,contacts,context);
 if(!offer?.choices.some(c=>c.id===context?.choice))return unchanged;
 if(context.choice==="later")return {...unchanged,message:"A reunião continua durante o horário do festival. Nenhuma decisão foi registrada."};
 const entry={personId:offer.personId,choice:context.choice,day:facts.actionDay,block:facts.actionBlockIndex};
 const next={version:1,entries:[...(r?.entries??[]),entry]};
 if(!festivalCoherent(next,facts,contacts))return unchanged;
 return {changed:true,record:next,message:festivalMemory(next,offer.personId).reply};
}
// The relationship consequence is derived once from the receipt rather than
// an editable points balance or an automatic gift for attending.
export function festivalRelationship(contact,r){
 const old=contact?.relationship,m=festivalMemory(r,contact?.id);if(!old||!m||old.memories.some(e=>e.episode==="festival-das-casas"))return contact;
 const cooperated=m.entry.choice==="cooperate",points=Math.min(100,old.points+(cooperated?10:0)),rivalry=old.rivalry+(cooperated?0:1);
 return {...contact,relationship:{...old,points,rivalry,tier:points>=80?"confiança":points>=50?"amizade":points>=20?"conhecido":"contato",memories:[...old.memories,{episode:"festival-das-casas",choice:m.entry.choice,day:m.entry.day,block:m.entry.block,label:m.label}]}};
}
export function festivalView(r,facts){
 const entries=validFestival(r)?r?.entries??[]:[],week=festivalWeek(facts?.actionDay),open=festivalWindow(facts);
 return {available:open,week,completed:entries.length,total:HOUSE_FESTIVAL_PEERS.length,closed:week>8,peers:HOUSE_FESTIVAL_PEERS.map(p=>({id:p.id,name:p.name,house:p.house,participated:entries.some(e=>e.personId===p.id)}))};
}
export function festivalNote(r){
 if(!validFestival(r)||!r)return null;const total=r.entries.length,cooperation=r.entries.filter(e=>e.choice==="cooperate").length;
 return {title:"Festival das Casas · encontro social",place:"Grande Salão · semana 8",detail:total+"/3 conversas registradas: "+cooperation+" de cooperação, "+(total-cooperation)+" com tensão. As escolhas permanecem nas relações, sem título, pontos da casa ou aula concluída."};
}
