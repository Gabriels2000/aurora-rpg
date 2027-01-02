// Local, authored social ledger. Only first-year peer relationships in this
// slice; contact identities for every other citizen remain unchanged.
const F=Object.freeze;
const choice=(id,label,reply,points=0,rivalry=0)=>F({id,label,reply,points,rivalry});
export const SOCIAL_EPISODES=F([
 F({id:"listen",requires:null,prompt:"Uma primeira conversa tranquila. Quer ouvir o que seu colega tem a dizer?",choices:F([
  choice("listen","Ouvir com atenção","Obrigado por me ouvir. É bom poder conversar com calma.",20)])}),
 F({id:"study",requires:"magicDone",prompt:"A aula de Magia já terminou. Que estratégia de estudo você compartilharia?",choices:F([
  choice("compare-notes","Comparar anotações antes de praticar","Boa ideia. Vou conferir o que anotei antes da próxima prática.",20),
  choice("ask-for-clarity","Pedir esclarecimentos quando tiver dúvidas","Também acho melhor perguntar do que fingir que entendi.",20)])}),
 F({id:"disagree",requires:"historySourceDone",prompt:"Seu colega propõe uma interpretação de uma fonte. Como você reage a uma dúvida?",choices:F([
  choice("respect","Discordar com respeito e conferir a fonte","Podemos discordar e ainda conferir as evidências juntos.",20),
  choice("dismiss","Descartar a opinião sem ouvir","Prefiro continuar a discussão outra hora.",0,1)])}),
 F({id:"repair",requires:"historySourceDone",prompt:"Seu colega se lembra da conversa interrompida. Você quer retomar o assunto?",choices:F([
  choice("apologize","Pedir desculpas e ouvir a outra interpretação","Obrigado por voltar e ouvir. Podemos continuar os estudos sem essa tensão.",20,-1)])}),
 F({id:"reflect",requires:"runicDone",prompt:"Depois das aulas de runas, seu colega quer conversar sobre como vocês estudam.",choices:F([
  choice("share-method","Reconhecer a ajuda e combinar verificar os significados","Vou lembrar disso. Podemos confiar que o outro vai conferir as fontes.",20)])})
]);
const BY=new Map(SOCIAL_EPISODES.map(e=>[e.id,e]));
const isSlot=(v)=>Number.isSafeInteger(v?.day)&&v.day>=2&&Number.isInteger(v?.block)&&v.block>=0&&v.block<=12;
const after=(a,b)=>a.day>b.day||a.day===b.day&&a.block>b.block;
const exact=(v,keys)=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const getChoice=(event)=>BY.get(event.episode)?.choices.find(c=>c.id===event.choice);
function nextEpisode(events){
 const ids=events.map(e=>e.episode);
 if(!ids.includes("listen"))return BY.get("listen");
 if(!ids.includes("study"))return BY.get("study");
 if(!ids.includes("disagree"))return BY.get("disagree");
 if(events.find(e=>e.episode==="disagree")?.choice==="dismiss"&&!ids.includes("repair"))return BY.get("repair");
 if(!ids.includes("reflect"))return BY.get("reflect");
 return null;
}
export function validSocialEvents(events){
 if(!Array.isArray(events)||events.length<1||events.length>5)return false;
 const previous=[];
 for(const e of events){
  if(!exact(e,["episode","choice","day","block"])||!isSlot(e)||nextEpisode(previous)?.id!==e.episode||!getChoice(e)||previous.length&&!after(e,previous.at(-1)))return false;
  previous.push(e);
 }
 return true;
}
export function socialEventsCoherent(events,facts){
 if(!validSocialEvents(events)||facts?.registered!==true||!isSlot({day:facts.actionDay,block:facts.actionBlockIndex}))return false;
 const now={day:facts.actionDay,block:facts.actionBlockIndex};
 return events.every(e=>!after(e,now)&&(!BY.get(e.episode).requires||facts[BY.get(e.episode).requires]===true));
}
export function socialSummary(events=[]){
 if(events.length&&!validSocialEvents(events))return null;
 const points=events.reduce((n,e)=>n+getChoice(e).points,0);
 const rivalry=events.reduce((n,e)=>n+getChoice(e).rivalry,0);
 return {points,rivalry,tier:points>=80?"confiança":points>=50?"amizade":points>=20?"conhecido":"contato",
  memories:events.map(e=>({episode:e.episode,choice:e.choice,day:e.day,block:e.block,label:getChoice(e).label}))};
}
export function socialConversation(events,facts){
 if(events.length&&!socialEventsCoherent(events,facts))return null;
 const slot={day:facts?.actionDay,block:facts?.actionBlockIndex};
 if(facts?.registered!==true||!isSlot(slot))return null;
 const summary=socialSummary(events),episode=nextEpisode(events);
 const latest=events.at(-1),recall=latest?getChoice(latest).reply:"";
 if(!episode)return {summary,recall,prompt:null,choices:[]};
 if(latest&&!after(slot,latest)||episode.requires&&facts[episode.requires]!==true)return {summary,recall,prompt:null,choices:[]};
 return {summary,recall,prompt:episode.prompt,episode:episode.id,choices:[...episode.choices.map(({id,label})=>({id,label})),{id:"later",label:"Conversar outra hora"}]};
}
export function answerSocialEpisode(events,facts,{episode,choice:answer}={}){
 const offer=socialConversation(events,facts),unchanged={changed:false,events};
 if(!offer||offer.episode!==episode||!offer.choices.some(c=>c.id===answer))return unchanged;
 if(answer==="later")return {...unchanged,message:"Tudo bem. Podemos conversar quando você quiser."};
 const event={episode,choice:answer,day:facts.actionDay,block:facts.actionBlockIndex};
 const next=[...events,event];
 if(!socialEventsCoherent(next,facts))return unchanged;
 return {changed:true,events:next,message:getChoice(event).reply,summary:socialSummary(next)};
}
