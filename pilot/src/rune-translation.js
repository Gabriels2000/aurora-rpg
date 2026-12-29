import {RESEARCH_RUNES} from "./research-data.js";
// Reuse the actual ten glyphs gathered in the world, not invented symbols.
// The order is stable across reloads; the choices rotate deterministically.
const sequence=Object.freeze(["mor","ael","syl","lun","thal","vor","sol","nym","aer","ignis"]);
const byId=new Map(RESEARCH_RUNES.map(r=>[r.id,r]));
export const TRANSLATION_SEQUENCE=sequence;
export function validTranslation(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&
    Array.isArray(record.solved)&&record.solved.length>=1&&record.solved.length<=sequence.length&&record.solved.every((id,i)=>id===sequence[i]);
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
