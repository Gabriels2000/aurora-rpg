// C04.4: two existing animated original paintings, a separately collected
// written source, and a contextual comparison. No new doors, clues or rewards.
import {researchCoherent} from "./research-engine.js";
export const PORTRAIT_MISSION="y1_ch04_portraits";
export const PORTRAIT_SOURCE="discovery-archivists-chest";
const base=-((23.85+36.6)/2),wallZ=-43+.24;
// Shared with reception.picture() so the interaction cannot drift away from
// these exact two painted meshes. Their visual positions are unchanged.
export const CONTRADICTION_FRAMES=Object.freeze([
 Object.freeze({id:"portrait-account-a",label:"Retrato · primeira memória",x:base-1.3,y:2.05,z:wallZ,index:0,claim:"Lembro que a marca veio antes do corredor. Vi a pedra ser preparada, mas não conheço todos os registros."}),
 Object.freeze({id:"portrait-account-b",label:"Retrato · segunda memória",x:base+1.0,y:2.05,z:wallZ,index:1,claim:"Eu me lembro ao contrário: o corredor veio antes da marca. Ou foi assim que me contaram; não tenho uma data comprovada."})
]);
export const CONTRADICTION_ACTORS=Object.freeze(CONTRADICTION_FRAMES.map(f=>Object.freeze({id:f.id,label:f.label,x:f.x,z:f.z+1.16,radius:1.04,approach:true,kind:"portrait-account",frame:f.index})));
export const ARCHITECT_ACCOUNT="A planta mais antiga da Academia guarda marcas de três mãos distintas. Os corredores foram pensados para que as três casas sempre se encontrassem.";
export const CONTRADICTION_FIELDS=Object.freeze([
 {id:"first",label:"Qual afirmação foi feita pelo primeiro retrato?",choices:[["simultaneous","Marca e corredor surgiram ao mesmo tempo."],["mark-first","A marca veio antes do corredor."],["corridor-first","O corredor veio antes da marca."]]},
 {id:"second",label:"Qual afirmação foi feita pelo segundo retrato?",choices:[["corridor-first","O corredor veio antes da marca."],["mark-first","A marca veio antes do corredor."],["no-order","Nenhum dos dois relatou uma ordem."]]},
 {id:"conclusion",label:"O que a folha escrita permite registrar?",choices:[["chronology","A folha confirma a cronologia do primeiro retrato."],["author","Três mãos na planta comprovam a autoria da marca."],["insufficient","Há divergência; a folha não comprova a ordem da marca e do corredor."]]}
]);
const correctAnswer=Object.freeze({first:"mark-first",second:"corridor-first",conclusion:"insufficient"});
const plain=o=>o&&typeof o==="object"&&!Array.isArray(o);
const ids=CONTRADICTION_FRAMES.map(f=>f.id);
const answerOK=a=>plain(a)&&Object.keys(a).length===3&&Object.keys(correctAnswer).every(k=>a[k]===correctAnswer[k]);
export function portraitsEligible(p,facts){
 return facts?.registered===true&&facts.architectPage===true&&facts.clarusDone===true&&p?.guardian?.reported===true&&p?.research?.authorized===true&&p.research.runes?.includes("lun")===true&&researchCoherent(p.research,true,facts);
}
export function validPortraitAccounts(r){
 if(r===undefined)return true;
 if(!plain(r)||r.version!==1||!Array.isArray(r.heard)||r.heard.length<1||r.heard.length>2||new Set(r.heard).size!==r.heard.length||!r.heard.every(x=>ids.includes(x))||typeof r.source!=="boolean"||r.source&&r.heard.length!==2)return false;
 const done=Object.hasOwn(r,"answer");
 return Object.keys(r).length===(done?4:3)&&(!done||r.source&&answerOK(r.answer));
}
export function portraitAccountsCoherent(r,p,facts){return validPortraitAccounts(r)&&(r===undefined||portraitsEligible(p,facts));}
export function salvagePortraitAccounts(r,p,facts){return r&&portraitAccountsCoherent(r,p,facts)?{...r,heard:[...r.heard],...(r.answer?{answer:{...r.answer}}:{})}:undefined;}
export const portraitAccountsDone=r=>validPortraitAccounts(r)&&!!r?.answer;
export function portraitAccountsNote(r){return portraitAccountsDone(r)?{title:"Retratos contraditórios · divergência registrada",place:"Galeria de Retratos e Estátuas / Ala Leste",detail:"Primeira memória: marca antes do corredor. Segunda memória: corredor antes da marca. A Folha dos primeiros arquitetos descreve três mãos e a finalidade dos corredores, mas não sua cronologia em relação à marca. Não há prova suficiente para escolher uma versão; nenhuma nova evidência foi concedida."}:null;}
function reachable(a,p,blocked){
 if(!Number.isFinite(p?.x)||!Number.isFinite(p?.z)||!Number.isFinite(p?.y)||Math.abs(p.y)>.3||!Number.isFinite(a?.x)||!Number.isFinite(a?.z)||!Number.isFinite(a.radius))return false;
 const d=Math.hypot(a.x-p.x,a.z-p.z);if(d>a.radius)return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++)if(blocked(p.x+(a.x-p.x)*i/n,p.z+(a.z-p.z)*i/n))return false;
 return true;
}
export function portraitsAction(r,p,facts,action,blocked){
 const unchanged={handled:false,changed:false,record:r},a=action?.actor,frame=CONTRADICTION_FRAMES.find(f=>f.id===a?.id);
 if(action?.room!=="hall"||!a||(!frame&&a.id!==PORTRAIT_SOURCE)||!reachable(a,action.position,blocked))return unchanged;
 if(frame&&(a.kind!=="portrait-account"||a.frame!==frame.index))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!portraitsEligible(p,facts))return reply("Os retratos preservam suas lembranças. Retorne depois de reunir a Folha dos primeiros arquitetos e investigar o medalhão com Elowen.");
 if(!portraitAccountsCoherent(r,p,facts))return unchanged;
 if(portraitAccountsDone(r))return reply(frame?"Retrato • Uma divergência registrada ajuda mais que uma certeza inventada. Lembro da nossa comparação; a ordem continua sem comprovação.":"A comparação já está registrada. A fonte não mudou.");
 if(frame){
  if(action.type!=="interact")return unchanged;
  const heard=r?.heard??[];
  if(heard.includes(frame.id))return reply(frame.claim+" "+(heard.length===2?"Confronte as duas lembranças com a Folha dos primeiros arquitetos na Ala Leste.":"Ouça a outra moldura."));
  const next=[...heard,frame.id];
  return reply(frame.claim+" "+(next.length===2?"Confronte as duas lembranças com a Folha dos primeiros arquitetos na Ala Leste.":"Ouça a outra moldura."),{changed:true,record:{version:1,heard:next,source:false}});
 }
 if(r?.heard.length!==2)return reply("Ouça presencialmente as duas molduras antes de confrontar a página.");
 if(!r.source&&action.type==="interact")return reply("Folha dos primeiros arquitetos • "+ARCHITECT_ACCOUNT+" Compare o texto com as duas versões.",{changed:true,record:{...r,source:true},form:true});
 if(r.source&&action.type==="interact")return reply("Confronte as duas versões com o texto escrito.",{form:true});
 if(r.source&&action.type==="answer"){
  if(!answerOK(action.answer))return reply("A comparação não distingue as duas ordens ou atribui à fonte algo que ela não confirma. Revise o registro.",{form:true,values:action.answer});
  return reply("Retratos contraditórios · concluída. Uma divergência registrada ajuda mais que uma certeza inventada. O diário agora distingue os testemunhos da fonte escrita.",{changed:true,record:{...r,answer:{...correctAnswer}},completed:true});
 }
 return unchanged;
}
