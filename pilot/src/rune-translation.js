import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./research-data.js";
// Reuse the actual ten glyphs gathered in the world, not invented symbols.
// The order is stable across reloads; the choices rotate deterministically.
const sequence=Object.freeze(["mor","ael","syl","lun","thal","vor","sol","nym","aer","ignis"]);
export const REVIEW_STEPS=Object.freeze(["start","ael","lun","mor","vor"]);
const byId=new Map(RESEARCH_RUNES.map(r=>[r.id,r]));
export const TRANSLATION_SEQUENCE=sequence;
export function validTranslation(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&[2,3].includes(Object.keys(record).length)&&Object.keys(record).every(k=>["version","solved","review"].includes(k))&&record.version===1&&
    Array.isArray(record.solved)&&record.solved.length>=1&&record.solved.length<=sequence.length&&record.solved.every((id,i)=>id===sequence[i])&&(record.review===undefined||record.solved.length===10&&Array.isArray(record.review)&&record.review.length>=1&&record.review.length<=REVIEW_STEPS.length&&record.review.every((id,i)=>id===REVIEW_STEPS[i]));
}
export const translationCount=record=>validTranslation(record)?record?.solved.length??0:0;
const ready=(review,research,facts)=>review?.verified===true&&research?.reviewed===true&&research.runes?.length===10&&sequence.every(id=>research.runes.includes(id))&&facts.registered;
export function translationCoherent(record,review,research,facts){
  return validTranslation(record)&&(record===undefined||ready(review,research,facts));
}
function card(index){
  const rune=byId.get(sequence[index]),alternatives=[rune,byId.get(sequence[(index+3)%10]),byId.get(sequence[(index+7)%10])],rotation=index%3;
  const ordered=alternatives.slice(rotation).concat(alternatives.slice(0,rotation));
  return {glyph:rune.strokes,choices:ordered.map(r=>({id:r.id,label:r.meaning})),rune,number:index+1};
}
export function translationAction(record,review,research,facts,action){
  const unhandled={handled:false,changed:false,translation:record,message:""};
  if(action?.actor!=="academic-info-atelie_de_runas_e_artes"||action.room!=="academic-floor-7"||!ready(review,research,facts)||!translationCoherent(record,review,research,facts))return unhandled;
  const index=translationCount(record);
  // A finished exercise never takes away access to the instructor's lessons.
  if(index===sequence.length)return unhandled;
  const current=card(index),respond=(message,extra={})=>({handled:true,changed:false,translation:record,message,...extra});
  const question="Prova visual de leitura · "+current.number+"/10. Qual significado corresponde ao traço observado? Use o que registrou no grimório.";
  const options={choices:current.choices,glyph:current.glyph,glyphIndex:current.number};
  if(action.type==="interact")return respond(question,options);
  if(action.type!=="answer"||!current.choices.some(x=>x.id===action.choice))return unhandled;
  if(action.choice!==current.rune.id)return respond("Ainda não: compare o contorno com a inscrição registrada antes de escolher. "+question,options);
  const next={version:1,solved:sequence.slice(0,index+1)};
  if(index+1===sequence.length)return {...respond("Leitura conferida: os dez sinais foram relacionados aos significados canônicos. Nenhuma magia ou nova ala foi liberada."),changed:true,completed:true,translation:next};
  // Each correct answer is saved before the next distinct glyph appears.
  const upcoming=card(index+1);
  return {...respond("Correto: "+current.rune.name+" significa "+current.rune.meaning+". Próximo sinal · "+upcoming.number+"/10.",{choices:upcoming.choices,glyph:upcoming.glyph,glyphIndex:upcoming.number}),changed:true,translation:next};
}

export const runeReviewDone=r=>validTranslation(r)&&r?.review?.length===REVIEW_STEPS.length;
export const runeReviewEligible=(p,f)=>translationCount(p?.translation)===10&&translationCoherent(p.translation,p.runicReview,p.research,f);
export const runeReviewNote=r=>runeReviewDone(r)?{title:"Última revisão de símbolos",place:"Medalhão do Pátio / Galerias de Retratos e Clubes",detail:"Ael (luz), Lun (lua), Mor (memória) e Vor (proteção) foram revistos nos alvos originais com Lumen e Clarus. Somente observação e confirmação da leitura; nenhum selo foi ativado."}:null;
// Separate review receipts. Existing discovered runes and spell mastery never
// change. Magic presentation uses the same intent guard as the original clues.
export function finalRuneReviewAction(p,f,action,blocked){
 const r=p?.translation,no={handled:false,changed:false,record:r},step=r?.review?.length??0;
 if(!runeReviewEligible(p,f)||runeReviewDone(r))return no;
 const rune=byId.get(REVIEW_STEPS[step]),id=step===0||step<=2?"research-medallion":rune?.actor,actor=RESEARCH_ACTORS.find(a=>a.id===id),pos=action?.position;
 if(!actor||action?.actor!==id||action.room!==actor.room||![pos?.x,pos?.z,pos?.y].every(Number.isFinite)||Math.abs(pos.y)>.3||typeof blocked!=="function"||blocked(pos.x,pos.z)||Math.hypot(pos.x-actor.x,pos.z-actor.z)>actor.radius)return no;
 const dist=Math.hypot(pos.x-actor.x,pos.z-actor.z),n=Math.max(1,Math.ceil(Math.max(0,dist-.55)/.12));for(let i=0;i<=n;i++){const t=dist===0?0:i/n*Math.max(0,dist-.55)/dist;if(blocked(pos.x+(actor.x-pos.x)*t,pos.z+(actor.z-pos.z)*t))return no;}
 const reply=(message,extra={})=>({...no,handled:true,message,...extra});
 if(step===0){if(action.type!=="review-start")return no;return reply("Revisão iniciada: observe Ael com Lumen e Lun com Clarus no medalhão. Depois visite as inscrições de Mor e Vor nas galerias.",{changed:true,record:{...r,review:["start"]}});}
 if(action.type==="interact")return reply("Revisão · "+rune.name+". Use "+(rune.spell==="lumen"?"Lumen":"Clarus")+" para conferir a inscrição já conhecida, sem ativar o selo.");
 if(action.type!=="cast")return no;
 if(action.spell!==rune.spell)return reply("Esse feitiço não corresponde à inscrição a revisar. Nenhum efeito aplicado.");
 const next={...r,review:REVIEW_STEPS.slice(0,step+1)};
 return reply(runeReviewDone(next)?"Revisão concluída: quatro inscrições conferidas, nenhuma ativação.":rune.name+" · "+rune.meaning+" conferida. Próximo sinal: "+byId.get(REVIEW_STEPS[step+1]).name+".",{changed:true,record:next,cast:rune.spell,rune:rune.id,completed:runeReviewDone(next)});
}
