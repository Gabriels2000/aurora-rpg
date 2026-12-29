// Return to the actual Vor already collected in the Club gallery. This is a
// supervised reinterpretation of an existing inscription, not a new power.
export const VOR_REVIEW_CHOICES=Object.freeze([
  Object.freeze({id:"active-protection",label:"A marca prova que há uma proteção ativa"}),
  Object.freeze({id:"vor-context",label:"O contorno e a base correspondem a Vor, proteção; a marca não comprova um efeito ativo"}),
  Object.freeze({id:"open-door",label:"Reconhecer Vor concede acesso automático a uma porta"})
]);
export function validRunicReview(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===3&&record.version===1&&record.observed===true&&typeof record.verified==="boolean";
}
const ready=(history,research,facts)=>history?.evidence?.length===3&&research?.runes?.includes("vor")&&facts.registered===true&&facts.runicMeaningDone===true&&facts.runicProtectionDone===true;
export function runicReviewCoherent(record,history,research,facts){
  return validRunicReview(record)&&(record===undefined||ready(history,research,facts));
}
export function runicReviewAction(record,history,research,facts,action){
  const unhandled={handled:false,changed:false,runicReview:record,message:""};
  if(action?.actor!=="research-vor"||action.room!=="hall"||!ready(history,research,facts)||!runicReviewCoherent(record,history,research,facts))return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,runicReview:record,message,...extra});
  if(record?.verified)return respond("Vor já foi reavaliado com os traçados do guia. A proteção é o significado do sinal, não a prova de um poder ativo.");
  if(action.type==="cast"){
    if(action.spell!=="lumen")return respond("Use Lumen para observar a marca de Vor, não para forçar uma proteção.");
    if(record?.observed)return respond("O traçado iluminado já está registrado. Interaja com a inscrição para comparar com o guia.",{cast:"lumen",rune:"vor"});
    return {...respond("Lumen revela as duas hastes e a linha inferior de Vor. Interaja para comparar a inscrição com o guia.",{cast:"lumen",rune:"vor"}),changed:true,runicReview:{version:1,observed:true,verified:false}};
  }
  if(!record?.observed)return respond("Use Lumen novamente na inscrição para conferir o contorno estudado, sem alterá-la.");
  const prompt="Inscrição de Vor • As duas hastes e a base correspondem ao guia. Qual leitura é responsável?";
  if(action.type==="interact")return respond(prompt,{choices:VOR_REVIEW_CHOICES});
  if(action.type!=="answer"||!VOR_REVIEW_CHOICES.some(x=>x.id===action.choice))return unhandled;
  if(action.choice!=="vor-context")return respond("Ainda não: reconhecer um símbolo não concede acesso nem comprova efeito ativo. "+prompt,{choices:VOR_REVIEW_CHOICES});
  return {...respond("Inscrição legível • Você comparou Vor com os traçados do guia e registrou sua interpretação. O capítulo O traçado das runas foi concluído."),changed:true,completed:true,runicReview:{version:1,observed:true,verified:true}};
}
