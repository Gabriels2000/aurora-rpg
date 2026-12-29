// Year 1 chapter 6: read the existing two canonical foundation documents
// in the authorized Library and reading mezzanine, never the locked archive.
const stages=Object.freeze([
  Object.freeze({id:"consult-index",actor:"academic-info-sala_de_estudo_silencioso",room:"academic-floor-6",
    note:Object.freeze({title:"Índice da consulta",place:"Sala de Estudo Silencioso",detail:"Anotação da guardiã e Folha dos primeiros arquitetos: autoria, procedência e contexto a comparar."}),
    question:"Sala de Estudo Silencioso • O índice de pesquisa aponta duas fontes já existentes na academia. Como devemos preparar a consulta?",
    choices:Object.freeze([{id:"ignore-context",label:"Tratar toda inscrição como um relato completo da fundação"},{id:"index-sources",label:"Registrar onde as duas fontes foram encontradas, autoria conhecida e limites do contexto"},{id:"force-archive",label:"Abrir o Arquivo Histórico restrito para descobrir a resposta"}]),
    correct:"index-sources",success:"Consulta preparada. Leve a Anotação da guardiã e a Folha dos primeiros arquitetos ao mezanino autorizado. Se a Folha ainda não está no grimório, procure o baú dos arquivistas na Ala Leste do térreo."}),
  Object.freeze({id:"compare-documents",actor:"academic-info-mezanino_leitura",room:"academic-library-mezzanine",
    note:Object.freeze({title:"Comparação das duas fontes",place:"Mezanino da Biblioteca",detail:"A planta registra três marcas de mãos; a guardiã deixou uma frase. As fontes não identificam por si sós todos os autores nem os acontecimentos."}),
    question:"Mezanino de leitura • A Folha dos primeiros arquitetos menciona três mãos distintas e corredores que aproximavam as casas. A Anotação da guardiã registra uma frase revelada pela luz. O que a comparação permite afirmar?",
    choices:Object.freeze([{id:"three-names",label:"As três mãos revelam os nomes e intenções exatos dos fundadores"},{id:"same-author",label:"Os documentos foram necessariamente escritos pela mesma pessoa"},{id:"separate-evidence",label:"As fontes registram elementos distintos, e não identificam por si sós todos os autores ou datas"}]),
    correct:"separate-evidence",success:"Comparação registrada. Retorne à Biblioteca Central e relacione a leitura à evidência de Sol, sem concluir além do que os registros demonstram."}),
  Object.freeze({id:"verify-note",actor:"academic-info-biblioteca_central",room:"academic-floor-6",
    note:Object.freeze({title:"Anotação histórica verificada",place:"Biblioteca Central",detail:"Sol significa sol; a inscrição, o documento de arquitetura e a anotação são evidências de contexto, não uma explicação conclusiva da fundação."}),
    question:"Biblioteca Central • Sol está registrado na investigação. Você também estudou a folha arquitetônica e a anotação da guardiã. Que nota deve entrar nas Crônicas?",
    choices:Object.freeze([{id:"prove-future",label:"Afirmar que os registros identificam todos os segredos da academia"},{id:"context-only",label:"Registrar as evidências e a leitura de Sol; deixar em aberto o que as fontes não comprovam"},{id:"forget-sources",label:"Apagar as fontes porque não explicam todo o mistério"}]),
    correct:"context-only",success:"Anotação verificada. Os três registros históricos foram preservados nas Crônicas. Nenhuma área restrita ou revelação de anos posteriores foi aberta."})
]);
export const HISTORY_STEPS=stages;
export function validHistoryInvestigation(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&
    Object.keys(record).length===2&&record.version===1&&Array.isArray(record.evidence)&&
    record.evidence.length>=1&&record.evidence.length<=stages.length&&
    record.evidence.every((id,index)=>id===stages[index].id);
}
export const historyCount=record=>validHistoryInvestigation(record)?record?.evidence.length??0:0;
const firstReady=(botany,facts)=>botany?.evidence?.length===3&&facts.registered===true&&facts.historyDone===true&&facts.historySourceDone===true&&facts.accessEvents?.includes("orientation-first-year");
const compareReady=(research,facts)=>facts.architectPage===true&&facts.guardianPage===true&&facts.accessEvents?.includes("library-guidance")&&research.runes?.includes("sol");
export function historyInvestigationCoherent(record,botany,research,facts){
  return validHistoryInvestigation(record)&&(record===undefined||firstReady(botany,facts)&&(historyCount(record)<2||compareReady(research,facts)));
}
export function historyInvestigationAction(record,botany,research,facts,action){
  const unhandled={handled:false,changed:false,historyInvestigation:record,message:""};
  if(!stages.some(s=>s.actor===action?.actor&&s.room===action.room)||botany?.evidence?.length!==3||!facts.registered)return unhandled;
  if(!historyInvestigationCoherent(record,botany,research,facts))return unhandled;
  const index=historyCount(record),step=stages[index];
  // Keep the central library's existing teacher access available when the
  // historian's investigation is not explicitly using it.
  if(action.actor==="academic-info-biblioteca_central"&&(!step||step.actor!==action.actor))return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,historyInvestigation:record,message,...extra});
  if(!firstReady(botany,facts))return respond("Os registros da fundação • Conclua Tradição oral e registro (História 02) e obtenha a autorização da Biblioteca Central.");
  if(!step)return respond("Os registros da fundação já estão verificados nas Crônicas.");
  if(step.actor!==action.actor)return respond("Consulte "+(index===0?"a Sala de Estudo Silencioso":index===1?"o mezanino autorizado da Biblioteca":"a Biblioteca Central")+" para a próxima etapa.");
  if(index>=1&&!compareReady(research,facts))return respond("A comparação exige a anotação, a Folha dos primeiros arquitetos e a autorização do mezanino. Confira o baú da Ala Leste e a orientação da Biblioteca Central.");
  if(action.type==="interact")return respond(step.question,{choices:step.choices});
  if(action.type!=="answer"||!step.choices.some(c=>c.id===action.choice))return unhandled;
  if(action.choice!==step.correct)return respond("Ainda não: diferencie o registro observado de uma hipótese ou uma conclusão que as fontes não permitem. "+step.question,{choices:step.choices});
  return {...respond(step.success),changed:true,historyInvestigation:{version:1,evidence:stages.slice(0,index+1).map(s=>s.id)},completed:index===stages.length-1};
}
