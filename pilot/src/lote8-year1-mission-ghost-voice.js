// Optional Chapter 2: consult the actual Brumafria Guardian, then revisit the
// already collected guardian relief. No Aurora Guardian main-quest flag.
export const VOICE_MISSION="y1_ch02_ghost";
export const VOICE_GHOST="ghost_brumafria";
export const VOICE_SOURCE="discovery-guardian-seal";
export const VOICE_FRAGMENTS=Object.freeze([
 "Lembro de um conselho entre os mestres: uma marca de luz não bastava sem observar o relevo e seu entorno.",
 "Acho que o conselho foi escrito por um mestre da minha casa. Não vi a autoria, contudo, e o tempo embaralhou a memória."
]);
export const VOICE_TEXT="A Aurora não guarda seus segredos dos curiosos, mas dos que deixam de olhar.";
export const VOICE_CHOICES=Object.freeze([
 {id:"author",label:"O relevo confirma que um mestre de Brumafria escreveu o conselho."},
 {id:"uncertain",label:"A anotação valoriza a observação; a memória coincide nisso, mas a autoria permanece desconhecida."},
 {id:"date",label:"A inscrição comprova a data e a ordem exata do conselho."}
]);
const events=Object.freeze(["permission","fragment-1","fragment-2","source","verified"]);
const expected="uncertain";
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function validGhostVoice(r){
 if(r===undefined)return true;
 if(!r||typeof r!=="object"||Array.isArray(r)||r.version!==1||r.witness!==VOICE_GHOST||!Array.isArray(r.events)||r.events.length<1||r.events.length>events.length||!r.events.every((x,i)=>x===events[i]))return false;
 const done=r.events.length===events.length;
 return Object.keys(r).length===(done?4:3)&&(done?r.answer===expected:!own(r,"answer"));
}
export function ghostVoiceEligible(p,facts){
 return facts?.registered===true&&facts.guardianPage===true&&p?.ghostObservations?.observed?.includes(VOICE_GHOST)===true;
}
export function ghostVoiceCoherent(r,p,facts){return validGhostVoice(r)&&(r===undefined||ghostVoiceEligible(p,facts));}
export function salvageGhostVoice(r,p,facts){return r&&ghostVoiceCoherent(r,p,facts)?{...r,events:[...r.events]}:undefined;}
export const ghostVoiceDone=r=>validGhostVoice(r)&&r?.events.length===events.length;
export function ghostVoiceNote(r){return ghostVoiceDone(r)?{title:"Uma voz na galeria · testemunho",place:"Ala Oeste / Galeria de Retratos e Estátuas",detail:"O Guardião da Casa Brumafria recorda um conselho sobre observar o relevo. A anotação escrita valoriza a observação; autoria e data da lembrança não foram confirmadas. Testemunho contextual, não prova definitiva."}:null;}
function lineClear(blocked,a,b){
 if(!Number.isFinite(a?.x)||!Number.isFinite(a?.z)||!Number.isFinite(a?.y)||Math.abs(a.y)>.3||!Number.isFinite(b?.x)||!Number.isFinite(b?.z))return false;
 const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>b.radius||d<0)return false;
 const n=Math.max(1,Math.ceil(d/.12));
 for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
 return true;
}
export function ghostVoiceAction(r,p,facts,action,blocked){
 const unchanged={handled:false,changed:false,record:r};
 const a=action?.actor;if(action?.room!=="hall"||!a||![VOICE_GHOST,VOICE_SOURCE].includes(a.id)||!lineClear(blocked,action.position,a))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!ghostVoiceEligible(p,facts))return reply("Consulte a anotação escrita e encontre o Guardião da Casa Brumafria na Ala Oeste após a matrícula.");
 if(!ghostVoiceCoherent(r,p,facts))return unchanged;
 if(ghostVoiceDone(r))return reply("O testemunho contextual já foi registrado; autoria e data permanecem desconhecidas.");
 const next=r?.events.length??0;
 const append=(message,extra={})=>reply(message,{changed:true,record:{version:1,witness:VOICE_GHOST,events:events.slice(0,next+1),...(next===4?{answer:expected}:{})},...extra});
 if(a.id===VOICE_GHOST){
   if(a.identity!==VOICE_GHOST||a.form!=="spirit"||a.kind!=="lote8-ghost")return unchanged;
   if(next===0){
     if(action.type==="permission")return append("As lembranças não são o mesmo que registros. Posso contar o que recordo, não jurar que tudo aconteceu assim. Volte a falar comigo quando estiver preparado.");
     return reply("Guardião da Casa Brumafria • Você pode solicitar autorização para ouvir uma memória, sem assumir que seja prova.",{button:["permission","Solicitar autorização para ouvir"]});
   }
   if(next===1||next===2){
     if(action.type==="listen")return append(VOICE_FRAGMENTS[next-1]+(next===1?" Ouça também a outra parte da lembrança.":" Compare os dois fragmentos com a anotação no relevo da guardiã."));
     return reply("Guardião da Casa Brumafria • Escute o "+(next===1?"primeiro":"segundo")+" fragmento da minha recordação.",{button:["listen","Ouvir fragmento "+next]});
   }
   return reply("Compare o que ouviu com a fonte escrita na Galeria de Retratos e Estátuas. Ela não comprova tudo o que recordo.");
 }
 if(next<3)return reply("Antes de confrontar a fonte, solicite a autorização e escute os dois fragmentos com o Guardião da Casa Brumafria.");
 if(next===3&&action.type==="interact")return append("Anotação da guardiã • “"+VOICE_TEXT+"” Confira o conteúdo com os dois testemunhos antes de registrar a comparação.",{review:true});
 if(next===4&&action.type==="interact")return reply("Fonte escrita • “"+VOICE_TEXT+"” Compare e registre apenas o que foi sustentado.",{review:true});
 if(next===4&&action.type==="answer"){
  if(action.choice!==expected)return reply("Esse relato pressupõe uma autoria ou data que a anotação não comprova. Compare novamente.",{review:true});
  return append("Uma voz na galeria · concluída. Você fez bem em não tomar uma lembrança como prova. Testemunho contextual registrado no diário, sem revelar nova pista ou conceder permissão.",{completed:true});
 }
 return unchanged;
}
