// C06.5 — a real-source sorting board, independent of the academic exercises
// and catalog-location activity. All three claims derive from known facts.
import {historyCount,historyInvestigationCoherent} from "./history-investigation.js";
export const HISTORY_REVIEW_MISSION="y1_ch06_review",REVIEW_SECTOR="academic-library-mezzanine";
export const REVIEW_CARDS=Object.freeze([
 {id:"architect",name:"Ficha da planta",claim:"A Folha dos primeiros arquitetos menciona três mãos distintas e corredores entre as casas.",category:"written",color:"#637f99"},
 {id:"hypothesis",name:"Ficha de autoria",claim:"As três mãos permitem atribuir a marca a três autores identificados.",category:"hypothesis",color:"#637f99"},
 {id:"sol",name:"Ficha de Sol",claim:"O sinal Sol foi localizado e registrado durante a exploração.",category:"observed",color:"#637f99"}
]);
export const REVIEW_SLOTS=Object.freeze([
 {id:"observed",name:"Observação registrada",color:"#47928f"},
 {id:"written",name:"Fonte escrita",color:"#b49661"},
 {id:"hypothesis",name:"Hipótese não comprovada",color:"#9d718c"}
]);
const ids=REVIEW_CARDS.map(c=>c.id),slotIds=REVIEW_SLOTS.map(s=>s.id);
const plain=v=>v&&typeof v==="object"&&!Array.isArray(v);
const fresh=()=>({version:1,held:null,placed:[null,null,null],verified:false});
const correctlySorted=r=>REVIEW_SLOTS.every((slot,i)=>REVIEW_CARDS.find(c=>c.id===r.placed[i])?.category===slot.id);
export function validHistoryReview(r){
 if(r===undefined)return true;
 if(!plain(r)||Object.keys(r).length!==4||r.version!==1||!Array.isArray(r.placed)||r.placed.length!==3||!r.placed.every(a=>a===null||ids.includes(a))||!(r.held===null||ids.includes(r.held))||typeof r.verified!=="boolean")return false;
 const cards=[r.held,...r.placed].filter(Boolean);return new Set(cards).size===cards.length&&(!r.verified||r.held===null&&correctlySorted(r));
}
export function reviewEligible(p,f){
 return f?.registered===true&&f.architectPage===true&&f.guardianPage===true&&f.accessEvents?.includes("orientation-first-year")===true&&f.accessEvents?.includes("library-guidance")===true&&p?.research?.runes?.includes("sol")===true&&historyCount(p.historyInvestigation)===3&&historyInvestigationCoherent(p.historyInvestigation,p.botany,p.research,f);
}
export const historyReviewCoherent=(r,p,f)=>validHistoryReview(r)&&(r===undefined||reviewEligible(p,f));
export const salvageHistoryReview=(r,p,f)=>r&&historyReviewCoherent(r,p,f)?{...r,placed:[...r.placed]}:undefined;
export const historyReviewDone=r=>validHistoryReview(r)&&r?.verified===true;
export const historyReviewNote=r=>historyReviewDone(r)?{title:"Revisão de História · método aplicado",place:"Mezanino de leitura",detail:"Observação: Sol registrado. Fonte escrita: a Folha menciona três mãos e corredores. Hipótese não comprovada: a atribuição de uma marca a autores identificados. A revisão não amplia as evidências descobertas."}:null;
export function historyReviewLayout(plan,blocked){
 if(plan?.id!==REVIEW_SECTOR||!plan.accessible||!plan.rooms.some(r=>r.id==="mezanino_leitura"&&!r.locked))return null;
 const tables=plan.props.filter(f=>f.kind==="monumental-reading"&&Math.abs(f.z+27)<.01).sort((a,b)=>a.x-b.x);if(tables.length!==2)return null;
 const [source,destination]=tables;
 const cardActors=REVIEW_CARDS.map((c,i)=>({id:"history-review-card-"+c.id,label:c.name,kind:"history-review-card",card:c.id,x:source.x+(i-1)*.88,z:source.z+source.d/2+.69,radius:.68,approach:true}));
 const slotActors=REVIEW_SLOTS.map((c,i)=>({id:"history-review-slot-"+c.id,label:c.name,kind:"history-review-slot",slot:c.id,x:destination.x+(i-1)*.88,z:destination.z+destination.d/2+.69,radius:.68,approach:true}));
 const confirm={id:"history-review-confirm",label:"Conferir a revisão",kind:"history-review-confirm",x:destination.x,z:destination.z-destination.d/2-.74,radius:.9,approach:true};
 const actors=[...cardActors,...slotActors,confirm];return actors.every(a=>!blocked(a.x,a.z))?{actors,source,destination,cardActors,slotActors,confirm}:null;
}
function reachable(a,p,blocked){
 if(![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.3)return false;
 const d=Math.hypot(a.x-p.x,a.z-p.z);if(d>a.radius)return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++)if(blocked(p.x+(a.x-p.x)*i/n,p.z+(a.z-p.z)*i/n))return false;
 return true;
}
export function historyReviewAction(r,p,f,action,layout,blocked){
 const unchanged={handled:false,changed:false,record:r},a=layout?.actors.find(a=>a.id===action?.actor);
 if(action?.room!==REVIEW_SECTOR||!a||!reachable(a,action.position,blocked)||!historyReviewCoherent(r,p,f))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra}),change=(message,record,extra={})=>reply(message,{changed:true,record,...extra});
 if(!reviewEligible(p,f))return reply("Revisão • verifique a investigação histórica e obtenha a autorização do mezanino.");
 if(historyReviewDone(r))return reply("O método foi aplicado: observação, fonte escrita e hipótese permanecem distintos. A revisão já está nas Crônicas.");
 const next=r?{...r,placed:[...r.placed]}:fresh();
 if(a.kind==="history-review-card"){
  const card=REVIEW_CARDS.find(c=>c.id===a.card);
  if(action.type==="interact")return reply(card.name+" • "+card.claim+(r?.held===card.id?" Você já está com esta ficha.":r?.placed.includes(card.id)?" Esta ficha já está na mesa de revisão.":" Leve-a para a categoria adequada."),{take:!next.held&&!next.placed.includes(card.id),returnCard:next.held===card.id});
  if(action.type==="return"&&next.held===card.id){next.held=null;return change("Ficha devolvida à mesa de origem.",next);}
  if(action.type==="take"&&!next.held&&!next.placed.includes(card.id)){next.held=card.id;return change("Ficha em mãos: "+card.claim+" Escolha o encaixe na mesa de revisão.",next);}
  return reply("Conclua ou devolva a ficha que está carregando.");
 }
 if(a.kind==="history-review-slot"){
  const i=slotIds.indexOf(a.slot),slot=REVIEW_SLOTS[i],placed=next.placed[i],held=next.held;
  if(action.type==="interact")return reply(slot.name+(placed?" · "+REVIEW_CARDS.find(c=>c.id===placed).claim:". Encaixe livre.")+(held?" Ficha em mãos: "+REVIEW_CARDS.find(c=>c.id===held).name+".":""),{place:!!held&&!placed,takeSlot:!held&&!!placed});
  if(action.type==="place"&&held&&!placed){next.placed[i]=held;next.held=null;return change("Ficha colocada em "+slot.name+". Revise as três antes de conferir o método.",next);}
  if(action.type==="take-slot"&&!held&&placed){next.held=placed;next.placed[i]=null;return change("Ficha retirada para corrigir sua classificação.",next);}
  return reply("Não é possível trocar duas fichas ao mesmo tempo. Deixe a ficha em mãos em um encaixe livre ou devolva-a à origem.");
 }
 if(action.type==="interact")return reply("Compare a observação realizada, o conteúdo da fonte escrita e a interpretação ainda não comprovada. "+next.placed.filter(Boolean).length+"/3 fichas nos encaixes.",{verify:next.placed.every(Boolean)&&!next.held});
 if(action.type==="verify"&&next.placed.every(Boolean)&&!next.held){
  if(!correctlySorted(next))return reply("As classificações misturam o que foi observado, o que uma fonte diz ou uma conclusão que ainda não se pode sustentar. Retire as fichas e reorganize os encaixes.",{verify:true});
  next.verified=true;return change("Método de História aplicado. As três classificações foram registradas nas Crônicas sem antecipar novas revelações.",next,{completed:true});
 }
 return reply("Coloque as três fichas antes de conferir.");
}
